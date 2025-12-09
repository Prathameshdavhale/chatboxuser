import React, { useState, useEffect, useContext } from "react";
import API from "../api/api";
import { AuthContext } from "../context/AuthContext";

export default function Sidebar({
  channels,
  selectedChannel,
  setSelectedChannel,
  refreshChannels,
}) {
  const [newChannelName, setNewChannelName] = useState("");
  const [search, setSearch] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);

  const { user } = useContext(AuthContext);

  // Socket MUST come from ChatPage through AuthContext OR you can pass via props
  const { socket } = useContext(AuthContext);

  const [onlineUsers, setOnlineUsers] = useState([]);
  const [unread, setUnread] = useState({});

  /* ---------------------------------------
        SOCKET – Online Users
  --------------------------------------- */
  useEffect(() => {
    if (!socket) return;

    socket.on("online-users", (users) => {
      setOnlineUsers(users);
    });

    return () => socket.off("online-users");
  }, [socket]);

  /* ---------------------------------------
        SOCKET – Unread Messages
  --------------------------------------- */
  useEffect(() => {
    if (!socket) return;

    const handleReceive = (msg) => {
      // Don't count unread if user is already inside that channel
      if (msg.channel === selectedChannel?._id) return;

      setUnread((prev) => ({
        ...prev,
        [msg.channel]: (prev[msg.channel] || 0) + 1,
      }));
    };

    socket.on("receive-message", handleReceive);

    return () => socket.off("receive-message", handleReceive);
  }, [socket, selectedChannel]);

  /* ---------------------------------------
        SELECT CHANNEL
  --------------------------------------- */
  const handleChannelClick = (ch) => {
    setSelectedChannel(ch);
    setUnread((prev) => ({ ...prev, [ch._id]: 0 })); // reset unread count
    setOpenMenuId(null);
  };

  /* ---------------------------------------
        CREATE NEW CHANNEL
  --------------------------------------- */
  const handleCreateChannel = async () => {
    if (!newChannelName.trim()) return;

    try {
      const res = await API.post("/api/channel", {
        name: newChannelName,
        department: user?.department, // required
      });

      setNewChannelName("");

      await refreshChannels();
      setSelectedChannel(res.data);
    } catch (err) {
      console.error("Channel create error:", err.response?.data);
      alert(err.response?.data?.error || "Failed to create channel");
    }
  };

  /* ---------------------------------------
        LEAVE CHANNEL
  --------------------------------------- */
  const handleLeave = async (id) => {
    try {
      await API.post(`/api/channel/${id}/leave`);
      await refreshChannels();

      // remove selection if user left selected channel
      if (selectedChannel?._id === id) {
        setSelectedChannel(null);
      }

      setOpenMenuId(null);
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.error || "Failed to leave channel");
    }
  };

  const toggleMenu = (id) => {
    setOpenMenuId(openMenuId === id ? null : id);
  };

  /* ---------------------------------------
        FILTER CHANNELS
  --------------------------------------- */
  const filteredChannels = channels.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  /* ---------------------------------------
        UI
  --------------------------------------- */
  return (
    <div style={styles.sidebar}>
      <div style={styles.header}>
        <div style={styles.sectionTitle}>Channels</div>

        <button style={styles.addBtn} onClick={handleCreateChannel}>
          +
        </button>
      </div>

      {/* Search */}
      <input
        style={styles.input}
        placeholder="Search channels"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Create new channel */}
      <input
        style={styles.input}
        placeholder="New channel name"
        value={newChannelName}
        onChange={(e) => setNewChannelName(e.target.value)}
      />

      {/* Channel List */}
      <div style={styles.channelList}>
        {filteredChannels.map((ch) => (
          <div
            key={ch._id}
            style={{
              ...styles.channelItem,
              background:
                selectedChannel?._id === ch._id ? "#E8EDFF" : "transparent",
            }}
          >
            <span
              onClick={() => handleChannelClick(ch)}
              style={styles.channelName}
            >
              #{ch.name}
            </span>

            {/* Unread Count */}
            {unread[ch._id] > 0 && (
              <span style={styles.unreadBadge}>{unread[ch._id]}</span>
            )}

            {/* Three dots menu */}
            <span style={styles.dots} onClick={() => toggleMenu(ch._id)}>
              ⋮
            </span>

            {/* Dropdown Menu */}
            {openMenuId === ch._id && (
              <div style={styles.dropdown}>
                {ch.createdBy?._id !== user._id && (
                  <div
                    style={styles.menuItem}
                    onClick={() => handleLeave(ch._id)}
                  >
                    Leave
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Online Users */}
      <div style={styles.sectionTitle}>
        Online Users ({onlineUsers.length})
      </div>

      <div style={styles.userList}>
        {onlineUsers.map((u) => (
          <div key={u} style={styles.userItem}>
            <div style={styles.dot}></div> {u}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------
        INLINE STYLES
--------------------------------------- */
const styles = {
  sidebar: {
    width: "260px",
    height: "100vh",
    background: "#FFFFFF",
    borderRight: "1px solid #E5E5E5",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "10px",
  },
  sectionTitle: {
    fontWeight: 600,
    fontSize: "15px",
    marginTop: "10px",
    marginBottom: "5px",
    color: "#444",
  },
  addBtn: {
    padding: "5px 12px",
    fontSize: "18px",
    background: "#4A6CF7",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  input: {
    padding: "10px",
    marginBottom: "10px",
    borderRadius: "6px",
    border: "1px solid #DDD",
    fontSize: "14px",
  },
  channelList: {
    flex: 1,
    overflowY: "auto",
    marginTop: "10px",
  },
  channelItem: {
    position: "relative",
    padding: "10px",
    borderRadius: "6px",
    cursor: "pointer",
    marginBottom: "6px",
    fontSize: "15px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  channelName: { flex: 1 },
  unreadBadge: {
    background: "#FF5252",
    color: "white",
    padding: "2px 8px",
    borderRadius: "10px",
    fontSize: "12px",
    marginRight: "10px",
  },
  dots: {
    fontSize: "20px",
    cursor: "pointer",
    padding: "0 6px",
  },
  dropdown: {
    position: "absolute",
    right: 0,
    top: "40px",
    background: "white",
    border: "1px solid #ddd",
    borderRadius: "6px",
    width: "140px",
    zIndex: 10,
    boxShadow: "0 0 6px rgba(0,0,0,0.15)",
  },
  menuItem: {
    padding: "8px",
    cursor: "pointer",
  },
  userList: {
    height: "160px",
    overflowY: "auto",
    paddingRight: "5px",
    marginTop: "5px",
  },
  userItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "4px 0",
  },
  dot: {
    width: "8px",
    height: "8px",
    background: "green",
    borderRadius: "50%",
  },
};
