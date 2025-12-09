import React, { useEffect, useState } from "react";
import API, { getChannels, joinChannel, leaveChannel } from "../api/api";

export default function ChannelList({
  selectedChannel,
  setSelectedChannel,
  refreshChannelsFromParent,
}) {
  const [channels, setChannels] = useState([]);
  const [newChannelName, setNewChannelName] = useState("");

  const userId = localStorage.getItem("userId");

  /* ============================
        LOAD CHANNELS
  ============================ */
  const loadChannels = async () => {
    const res = await getChannels();
    setChannels(res.data);
  };

  useEffect(() => {
    loadChannels();
  }, []);

  /* ============================
        CREATE CHANNEL
  ============================ */
  const handleCreateChannel = async () => {
    if (!newChannelName.trim()) return;

    try {
      await API.post("/channels", { name: newChannelName });
      setNewChannelName("");
      loadChannels();
      if (refreshChannelsFromParent) refreshChannelsFromParent();
    } catch (error) {
      console.log("Create channel error:", error);
    }
  };

  /* ============================
         JOIN CHANNEL
  ============================ */
  const handleJoin = async (id) => {
    await joinChannel(id);
    loadChannels();
  };

  /* ============================
         LEAVE CHANNEL
  ============================ */
  const handleLeave = async (id) => {
    await leaveChannel(id);
    loadChannels();
  };

  return (
    <div
      style={{
        width: "260px",
        background: "#1e1f22",
        color: "white",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        borderRight: "1px solid #2c2d30",
        height: "100vh",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
        <h2 style={{ fontSize: "20px", margin: 0 }}>Channels</h2>

        {/* Create button */}
        <button
          onClick={handleCreateChannel}
          style={{
            background: "#3b3d44",
            border: "none",
            padding: "5px 10px",
            color: "white",
            borderRadius: "5px",
            cursor: "pointer",
            fontSize: "18px",
          }}
        >
          +
        </button>
      </div>

      {/* Input field */}
      <input
        value={newChannelName}
        onChange={(e) => setNewChannelName(e.target.value)}
        placeholder="New channel name"
        style={{
          padding: "8px",
          marginBottom: "10px",
          borderRadius: "6px",
          border: "none",
          background: "#2b2d31",
          color: "white",
        }}
      />

      {/* Channel List */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {channels.map((ch) => {
          const isMember = ch.members.some((m) => m._id === userId);
          const selected = selectedChannel?._id === ch._id;

          return (
            <div
              key={ch._id}
              style={{
                padding: "12px 14px",
                marginBottom: "8px",
                borderRadius: "6px",
                background: selected ? "#404249" : "#2b2d31",
                cursor: "pointer",
              }}
              onClick={() => setSelectedChannel(ch)}
            >
              <strong># {ch.name}</strong>
              <p style={{ margin: "3px 0", fontSize: "12px", opacity: 0.7 }}>
                Members: {ch.memberCount}
              </p>

              {/* Join / Leave Buttons */}
              {isMember ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLeave(ch._id);
                  }}
                  style={{
                    marginTop: "5px",
                    padding: "5px 10px",
                    background: "#8b0000",
                    border: "none",
                    color: "white",
                    borderRadius: "5px",
                    cursor: "pointer",
                  }}
                >
                  Leave
                </button>
              ) : (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleJoin(ch._id);
                  }}
                  style={{
                    marginTop: "5px",
                    padding: "5px 10px",
                    background: "#2d7d46",
                    border: "none",
                    color: "white",
                    borderRadius: "5px",
                    cursor: "pointer",
                  }}
                >
                  Join
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
