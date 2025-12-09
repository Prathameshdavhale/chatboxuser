import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext); // get user from context
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();           // clear user & disconnect socket
    navigate("/login"); // redirect to login page
  };

  return (
    <div style={styles.navbar}>
      <div style={styles.title}>Team Chat</div>

      <div style={styles.right}>
        {user && (
          <span style={styles.userText}>
            Hi, <strong>{user.username}</strong>
          </span>
        )}

        {user && (
          <button style={styles.logoutBtn} onClick={handleLogout}>
            Logout
          </button>
        )}
      </div>
    </div>
  );
}

// -------------------------
//        STYLES
// -------------------------
const styles = {
  navbar: {
    height: "60px",
    background: "#FFFFFF",
    borderBottom: "1px solid #E5E5E5",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 40px",
    fontFamily: "Inter, sans-serif",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },

  title: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#1976d2",
    letterSpacing: "0.5px",
  },

  right: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
  },

  userText: {
    fontSize: "15px",
    color: "#555",
  },

  logoutBtn: {
    padding: "8px 16px",
    background: "#FF5252",
    border: "none",
    color: "white",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
    transition: "0.2s ease",
  },
};
