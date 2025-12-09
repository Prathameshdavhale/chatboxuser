import { useState } from "react";
import API from "../api/api";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/api/auth/signup", {
        username,
        email,
        password,
        department,
      });

      console.log(res.data);
      alert("Account created successfully!");
      navigate("/login");
    } catch (e) {
      console.log(e.response?.data || e);
      alert("Registration failed");
    }
  };

  return (
    <>
      <Navbar />

      <div style={styles.container}>
        {/* LEFT SIDE INFO */}
        <div style={styles.infoBox}>
          <h1 style={styles.heading}>Create Your Account</h1>
          <p style={styles.text}>
            Join our team chat platform and start communicating instantly with
            your team members. Simple, fast, and secure.
          </p>

          <ul style={styles.benefits}>
            <li>✅ Secure login and encrypted messages</li>
            <li>✅ Real-time team collaboration</li>
            <li>✅ Create multiple groups and channels</li>
          </ul>
        </div>

        {/* RIGHT SIDE FORM */}
        <div style={styles.formBox}>
          <h2 style={styles.formTitle}>Register</h2>

          <form onSubmit={handleRegister}>

            <input
              style={styles.input}
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />

            <input
              style={styles.input}
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              style={styles.input}
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {/* Department Dropdown */}
            <select
              style={styles.input}
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              required
            >
              <option value="">Select Department</option>
              <option value="hr">HR</option>
              <option value="it">IT</option>
              <option value="accounts">Accounts</option>
            </select>

            <button type="submit" style={styles.button}>
              Create Account
            </button>
          </form>

          <p style={styles.link} onClick={() => navigate("/login")}>
            Already have an account? Login
          </p>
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
  },

  link: {
    marginTop: "12px",
    color: "#1976d2",
    cursor: "pointer",
    textDecoration: "underline",
    fontSize: "15px",
  },
};
