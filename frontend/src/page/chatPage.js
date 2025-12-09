import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import API from "../api/api";
import io from "socket.io-client";

import ChannelList from "../components/ChannelList"; 
import ChatWindow from "../components/ChatWindow";
import Navbar from "../components/Navbar";

import { useNavigate } from "react-router-dom";

export default function ChatPage() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [channels, setChannels] = useState([]);
  const [selectedChannel, setSelectedChannel] = useState(null);

  const [socket, setSocket] = useState(null);

  /* ---------------------------------------------------
       REDIRECT IF USER NOT LOGGED IN
  --------------------------------------------------- */
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || !user) {
      navigate("/login");
    }
  }, [user, navigate]);

  /* ---------------------------------------------------
       LOAD CHANNELS
  --------------------------------------------------- */
const loadChannels = () => {
  API.get("/api/channels")   // <-- correct
    .then((res) => {
      setChannels(res.data);

      if (!selectedChannel && res.data.length > 0) {
        setSelectedChannel(res.data[0]);
      }
    })
    .catch((err) => console.error("Channel load error:", err));
};


  useEffect(() => {
    loadChannels();
  }, []);

  /* ---------------------------------------------------
       SOCKET.IO INIT
  --------------------------------------------------- */
  useEffect(() => {
    const s = io("http://localhost:5000");
    setSocket(s);

    return () => s.disconnect();
  }, []);

  /* ---------------------------------------------------
       UI RENDER
  --------------------------------------------------- */
  return (
    <div style={styles.container}>
      
      {/* Channel Sidebar */}
      <ChannelList
        selectedChannel={selectedChannel}
        setSelectedChannel={setSelectedChannel}
        refreshChannelsFromParent={loadChannels} // reload on join/leave/create
      />

      {/* Chat Area */}
      <div style={styles.chatArea}>
        <Navbar user={user} />

        {selectedChannel ? (
          <ChatWindow
            channel={selectedChannel}
            socket={socket}
            user={user}
          />
        ) : (
          <div style={styles.noChannel}>
            Select a channel to start chatting
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------
       STYLES
--------------------------------------------------- */
const styles = {
  container: {
    display: "flex",
    height: "100vh",
    background: "#F8F9FD",
    overflow: "hidden",
  },

  chatArea: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    height: "100vh",
  },

  noChannel: {
    margin: "auto",
    fontSize: "20px",
    color: "#888",
  },
};
