import { createContext, useState, useEffect } from "react";
import { io } from "socket.io-client";

export const AuthContext = createContext();

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user")) || null
  );

  const [socket, setSocket] = useState(null);

  // Initialize or disconnect socket when user changes
  useEffect(() => {
    let newSocket;

    if (user) {
      localStorage.setItem("user", JSON.stringify(user));

      newSocket = io("http://localhost:5000", {
        query: { userId: user.id },
      });

      setSocket(newSocket);
    } else {
      localStorage.removeItem("user");
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }

    // Cleanup function
    return () => {
      if (newSocket) newSocket.disconnect();
    };
  }, [user]);

  // Logout function: clear user and disconnect socket
  const logout = () => {
    setUser(null);
    if (socket) {
      socket.disconnect();
      setSocket(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, socket, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
