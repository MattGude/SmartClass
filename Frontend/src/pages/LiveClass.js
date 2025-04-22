import React, { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import blackRectangle from "../assets/images/BlackRectangle.png";
import { BACKEND_WS } from "../config.js";

const LiveClass = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const socket = useRef(null);
  const [username, setUsername] = useState("");

  useEffect(() => {
    // Connect to web socket
    socket.current = new WebSocket(BACKEND_WS + "live-class");
    // Get the username for messages
    const savedUsername = localStorage.getItem("username");
    console.log("Retrieved username from localStorage:", savedUsername); // Add this line to check
    if (savedUsername) {
      setUsername(savedUsername);
    } else {
      setUsername("Unknown");
    }

    // Recieve a message from socket
    socket.current.onmessage = (event) => {
      // Add message to list
      setMessages((prev) => [...prev, event.data]);
    };

    // Close connection
    socket.current.onclose = () => {
      console.log("WebSocket closed");
    };

    return () => {
      socket.current.close();
    };
  }, []);
  // Sending message to socket
  const sendMessage = () => {
    // Check if message is empty string
    if (input.trim() !== "") {
      socket.current.send(username + ": " + input); // Send message to server
      setInput(""); // Empty text box
    }
  };

  return (
    <>
      <Navbar />
      <div style={{ marginTop: 60 }} /> {/* Give space for the navbar */}
      <img
        src={blackRectangle}
        class="img-fluid"
        style={{ height: 400, marginLeft: 100 }}
        alt="Teacher's Lecture Screen"
      ></img>
      <div className="container mt-5" style={{ marginBottom: 100 }}>
        <h2 className="mb-4">Chatroom</h2>
        <div
          className="border p-3 mb-3"
          style={{ height: "300px", overflowY: "scroll" }}
        >
          {messages.map((msg, idx) => (
            <div key={idx} className="text-muted">
              {msg}
            </div>
          ))}
        </div>
        <div className="input-group">
          <input
            type="text"
            className="form-control"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type a message..."
          />
          <button className="btn btn-primary" onClick={sendMessage}>
            Send
          </button>
        </div>
      </div>
    </>
  );
};

export default LiveClass;
