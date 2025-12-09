const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");
const connectDB = require("./config/db");

dotenv.config();

// -------------------------
//      CONNECT TO DB
// -------------------------
connectDB();

const app = express();
app.use(express.json());

// -------------------------
//         CORS
// -------------------------
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:3001"],
    credentials: true,
  })
);

// -------------------------
//        API ROUTES
// -------------------------
app.use("/api/auth", require("./routes/auth"));
app.use("/api/channel", require("./routes/channel"));
app.use("/api/message", require("./routes/message"));


// -------------------------
//     CREATE SERVER
// -------------------------
const server = http.createServer(app);

// -------------------------
//     SOCKET.IO
// -------------------------
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3000", "http://localhost:3001"],
    methods: ["GET", "POST"],
  },
});

app.set("io", io);

const onlineUsers = new Map();

// -------------------------
//     SOCKET.IO EVENTS
// -------------------------
io.on("connection", (socket) => {
  console.log("🔌 Socket connected:", socket.id);

  const userId = socket.handshake.query.userId;

  if (userId) {
    onlineUsers.set(userId, socket.id);
  }

  io.emit("online-users", [...onlineUsers.keys()]);

  // -------------------------
  //       JOIN CHANNEL
  // -------------------------
  socket.on("join-channel", ({ channelId, user }) => {
    if (!channelId || !user) return;

    // Leave previous channel
    if (socket.currentChannel) {
      socket.leave(socket.currentChannel);
      io.to(socket.currentChannel).emit("member-left", user.username);
    }

    socket.join(channelId);
    socket.currentChannel = channelId;

    io.to(channelId).emit("member-joined", user.username);
    console.log(`➡ ${user.username} joined channel: ${channelId}`);
  });

  // -------------------------
  //       TYPING EVENTS
  // -------------------------
  socket.on("typing", ({ channelId, username }) => {
    if (!channelId || !username) return;
    socket.to(channelId).emit("user-typing", { username });
  });

  socket.on("stop-typing", ({ channelId, username }) => {
    if (!channelId || !username) return;
    socket.to(channelId).emit("user-stop-typing", { username });
  });

  // -------------------------
  //       SEND MESSAGE
  // -------------------------
  socket.on("send-message", (data) => {
    if (!data || !data.channel || !data.text || !data.sender) {
      return console.error("❌ Invalid message payload", data);
    }
    io.to(data.channel).emit("receive-message", data);
  });

  // -------------------------
  //       DISCONNECT
  // -------------------------
  socket.on("disconnect", () => {
    console.log("❌ Socket disconnected:", socket.id);

    // Remove user from onlineUsers
    onlineUsers.forEach((value, key) => {
      if (value === socket.id) onlineUsers.delete(key);
    });

    io.emit("online-users", [...onlineUsers.keys()]);

    // Notify channel members if user was in a channel
    if (socket.currentChannel) {
      io.to(socket.currentChannel).emit("member-left", socket.id);
    }
  });
});

// -------------------------
//       START SERVER
// -------------------------
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
