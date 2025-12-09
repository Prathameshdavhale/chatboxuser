import React, { useEffect, useState, useRef } from "react";
import API from "../api/api";

export default function ChatWindow({ channel, socket, user }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [typingUser, setTypingUser] = useState("");

  const messageRef = useRef(null);
  const endRef = useRef(null);
  const typingTimeout = useRef(null);

  /* -----------------------------
        SCROLL TO BOTTOM
  ----------------------------- */
  const scrollToBottom = () => {
    setTimeout(() => {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 30);
  };

  /* -----------------------------
        ADD MESSAGE SAFELY
  ----------------------------- */
  const addMessage = (msg) => {
    setMessages((prev) => {
      const exists = prev.some((m) => m._id === msg._id);
      if (exists) return prev;
      return [...prev, msg];
    });
    scrollToBottom();
  };

  /* -----------------------------
        LOAD MESSAGES (API)
  ----------------------------- */
  const loadMessages = async (reset = false) => {
    if (!channel) return;

    try {
      const res = await API.get(
        `/api/message/${channel._id}?page=${reset ? 1 : page}`
      );

      const msgs = res.data || [];

      if (reset) {
        setMessages(msgs);
        setPage(2);
        setHasMore(msgs.length === 20);
        scrollToBottom();
        return;
      }

      if (msgs.length === 0) {
        setHasMore(false);
        return;
      }

      const oldHeight = messageRef.current.scrollHeight;

      // prepend old messages
      setMessages((prev) => [
        ...msgs.filter((m) => !prev.some((p) => p._id === m._id)),
        ...prev,
      ]);

      setPage((prev) => prev + 1);

      // Keep scroll at same message
      setTimeout(() => {
        const newHeight = messageRef.current.scrollHeight;
        messageRef.current.scrollTop = newHeight - oldHeight;
      }, 30);
    } catch (err) {
      console.error("Load messages error:", err);
    }
  };

  /* -----------------------------
        RELOAD WHEN CHANNEL CHANGES
  ----------------------------- */
  useEffect(() => {
    if (channel) {
      setPage(1);
      loadMessages(true);
    }
  }, [channel]);

  /* -----------------------------
        JOIN CHANNEL (SOCKET)
  ----------------------------- */
  useEffect(() => {
    if (!socket || !channel) return;

    socket.emit("join-channel", {
      channelId: channel._id,
      username: user.username,
    });
  }, [socket, channel, user.username]);

  /* -----------------------------
        RECEIVE MESSAGES (SOCKET)
  ----------------------------- */
  useEffect(() => {
    if (!socket) return;

    const handleReceive = (msg) => {
      if (msg.channel === channel?._id) {
        addMessage(msg);
      }
    };

    socket.on("receive-message", handleReceive);
    return () => socket.off("receive-message", handleReceive);
  }, [socket, channel]);

  /* -----------------------------
        TYPING INDICATOR
  ----------------------------- */
  useEffect(() => {
    if (!socket) return;

    const handleTyping = ({ username, channelId }) => {
      if (channelId === channel?._id && username !== user.username) {
        setTypingUser(username);
      }
    };

    const handleStopTyping = ({ username, channelId }) => {
      if (channelId === channel?._id && username !== user.username) {
        setTypingUser("");
      }
    };

    socket.on("user-typing", handleTyping);
    socket.on("user-stop-typing", handleStopTyping);

    return () => {
      socket.off("user-typing", handleTyping);
      socket.off("user-stop-typing", handleStopTyping);
    };
  }, [socket, channel, user.username]);

  /* -----------------------------
        SCROLL TO LOAD OLDER MESSAGES
  ----------------------------- */
  const handleScroll = () => {
    if (messageRef.current.scrollTop < 40 && hasMore) {
      loadMessages(false);
    }
  };

  /* -----------------------------
        HANDLE TYPING
  ----------------------------- */
  const handleTypingChange = (value) => {
    setText(value);

    if (!socket || !channel) return;

    socket.emit("typing", {
      channelId: channel._id,
      username: user.username,
    });

    clearTimeout(typingTimeout.current);

    typingTimeout.current = setTimeout(() => {
      socket.emit("stop-typing", {
        channelId: channel._id,
        username: user.username,
      });
    }, 1000);
  };

  /* -----------------------------
        SEND MESSAGE
  ----------------------------- */
  const sendMessage = async () => {
    if (!text.trim()) return;

    try {
      const res = await API.post(`/api/message/${channel._id}`, {
        sender: user.username,
        text,
      });

      const newMsg = { ...res.data, channel: channel._id };

      socket.emit("send-message", newMsg);

      addMessage(newMsg);
      setText("");
    } catch (err) {
      console.error("Send message error:", err);
    }
  };

  /* -----------------------------
        UI
  ----------------------------- */
  return (
    <div style={styles.wrapper}>
      {/* HEADER */}
      <div style={styles.header}>
        <div style={styles.headerTitle}>#{channel?.name}</div>
      </div>

      {/* MESSAGE AREA */}
      <div
        ref={messageRef}
        onScroll={handleScroll}
        style={styles.messageArea}
      >
        {messages.map((msg) => (
          <div
            key={msg._id || Math.random()}
            style={{
              ...styles.messageBubble,
              alignSelf:
                msg.sender === user.username ? "flex-end" : "flex-start",
              background:
                msg.sender === user.username ? "#E9ECFF" : "#F5F5F5",
            }}
          >
            <div style={styles.sender}>{msg.sender}</div>
            <div style={styles.text}>{msg.text}</div>
            <div style={styles.time}>
              {new Date(msg.timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        ))}

        {typingUser && (
          <div style={styles.typing}>{typingUser} is typing...</div>
        )}

        <div ref={endRef}></div>
      </div>

      {/* INPUT */}
      <div style={styles.inputBar}>
        <input
          value={text}
          placeholder="Type a message..."
          onChange={(e) => handleTypingChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          style={styles.input}
        />
        <button onClick={sendMessage} style={styles.sendButton}>
          Send
        </button>
      </div>
    </div>
  );
}

/* -----------------------------
        STYLES
----------------------------- */
const styles = {
  wrapper: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    background: "#FAFAFA",
    height: "100%",
  },
  header: {
    padding: "15px 20px",
    background: "#FFF",
    borderBottom: "1px solid #E5E5E5",
  },
  headerTitle: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#444",
  },
  messageArea: {
    flex: 1,
    padding: "20px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    background: "#F8F9FA",
  },
  messageBubble: {
    padding: "12px 16px",
    maxWidth: "70%",
    borderRadius: "12px",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 1px 3px rgba(200,200,200,0.4)",
  },
  sender: { fontSize: "13px", fontWeight: "600", marginBottom: "2px" },
  text: { fontSize: "15px", marginBottom: "6px" },
  time: { fontSize: "11px", color: "#999" },
  typing: {
    fontSize: "13px",
    color: "#666",
    fontStyle: "italic",
  },
  inputBar: {
    display: "flex",
    padding: "12px",
    borderTop: "1px solid #E5E5E5",
    background: "#FFF",
    gap: "10px",
  },
  input: {
    flex: 1,
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #DDD",
    fontSize: "16px",
  },
  sendButton: {
    padding: "12px 22px",
    background: "#4A6CF7",
    color: "white",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
  },
};
