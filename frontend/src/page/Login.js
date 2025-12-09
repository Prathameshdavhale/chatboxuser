import { useState, useContext } from "react";
import API from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const res = await API.post("/api/auth/login", { email, password });

      if (res.data.token) localStorage.setItem("token", res.data.token);
      if (res.data.user) setUser(res.data.user);

      navigate("/chat");
    } catch (e) {
      alert("Invalid login credentials");
    }
  };

  return (
    <>
      <Navbar />
      <div style={styles.container}>
        {/* LEFT FORM */}
        <div style={styles.formBox}>
          <h2 style={styles.formTitle}>Login to Team Chat</h2>

          <input
            style={styles.input}
            placeholder="Email"
            type="email"
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            style={styles.input}
            type="password"
            placeholder="Password"
            onChange={(e) => setPassword(e.target.value)}
          />

          <button style={styles.button} onClick={handleLogin}>
            Login
          </button>

          <p style={styles.link} onClick={() => navigate("/register")}>
            Create a new account
          </p>
        </div>

        {/* RIGHT INFORMATION */}
        <div style={styles.infoBox}>
          <h1 style={styles.heading}>Welcome Back!</h1>
          <p style={styles.text}>
            Log in to continue chatting with your team, share ideas, and stay
            connected. Our platform ensures secure messaging, instant
            notifications, and seamless collaboration.
          </p>
          <ul style={styles.benefits}>
            <li>📌 Instant messaging with team members</li>
            <li>📌 Create and manage group chats</li>
            <li>📌 Secure and encrypted conversations</li>
          </ul>
        </div>
      </div>
    </>
  );
}

// ---------- STYLES ----------
const styles = {
  container: {
    display: "flex",
    height: "calc(100vh - 60px)",
    fontFamily: "Arial, sans-serif",
  },

  formBox: {
    flex: 1,
    maxWidth: "500px",
    margin: "auto",
    padding: "40px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    borderRadius: "10px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
    background: "#fff",
  },

  formTitle: {
    fontSize: "28px",
    fontWeight: "600",
    marginBottom: "25px",
    color: "#1976d2",
  },

  input: {
    width: "100%",
    padding: "14px",
    marginBottom: "16px",
    border: "1px solid #ccc",
    borderRadius: "8px",
    fontSize: "15px",
  },

  button: {
    width: "100%",
    padding: "14px",
    background: "#1976d2",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px",
    marginTop: "8px",
    transition: "0.2s",
  },

  link: {
    marginTop: "12px",
    color: "#1976d2",
    cursor: "pointer",
    textDecoration: "underline",
    fontSize: "15px",
  },

  infoBox: {
    flex: 1,
    background: "#f0f4f8",
    padding: "60px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    color: "#333",
  },

  heading: {
    fontSize: "36px",
    marginBottom: "20px",
  },

  text: {
    fontSize: "18px",
    color: "#555",
    lineHeight: "1.6",
    marginBottom: "20px",
  },

  benefits: {
    fontSize: "16px",
    color: "#444",
    lineHeight: "1.8",
    paddingLeft: "20px",
  },
};
