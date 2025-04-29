import React, { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import blackRectangle from "../assets/images/BlackRectangle.png";
import { BACKEND_WS } from "../config.js";
import { useParams } from 'react-router-dom';
import { BACKEND_URL } from "../config.js";

const LiveClass = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const socket = useRef(null);
  const [username, setUsername] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [userId, setUserId] = useState();
  const { conversationId } = useParams(); // <- read the room id from URL!
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    // Fetch Previous messages from database and display them in the chat window
    const fetchPreviousMessages = async () => {
      try {
        const response = await fetch(BACKEND_URL + `/api/messages/conversation/${conversationId}`);
        const data = await response.json();
        console.log("Fetched previous messages:", data);
  
        // Pre-load previous messages
        setMessages(data.map(msg => `${msg.username}: ${msg.message}`)); // Assuming your message object structure
        setLoadingHistory(false);
      } catch (error) {
        console.error("Failed to load previous messages", error);
      }
    };
  
    fetchPreviousMessages();
    // Connect to web socket
    socket.current = new WebSocket(BACKEND_WS + "/live-class");
    // Get the username for messages
    const savedUsername = localStorage.getItem("username");

    // Check if user's data is saved. They shouldn't be allowed to access this page without it, but let's play it safe
    if (savedUsername) {
      setUsername(savedUsername);
    } else {
      setUsername("Anonymous");
    }

    // Get userId from local storage for dto
    const savedUserId = localStorage.getItem("id");
    setUserId(savedUserId);
    // console.log("Retrieved username from localStorage:", savedUserId); // Add this line to check
  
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
  }, [conversationId]);
  // Sending message to socket
  const sendMessage = () => {
    // Check if message is empty string
    if (input.trim() !== "") {
      // Build JSON object to send to backend
      const messagejson = {
        name: username,
        senderId: userId,
        conversationId: conversationId,
        message: input
      }

      // Check for anonymous mode
      if(anonymous) 
      {
        messagejson.name="Anonymous"
      }
      socket.current.send(JSON.stringify(messagejson)); // Send message to server
      setInput(""); // Empty text box
    }
  };

  return (
    <>
      <Navbar />
      <div style={{ marginTop: 60 }} /> {/* Give space for the navbar */}
      {/* image is placeholder, replace with teacher's notes or screen */}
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
        {/* Text field for chat */}
        <div className="input-group">
          <input
            type="text"
            className="form-control"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type a message..."
          />
          {/* Send message button */}
          <button className="btn btn-primary" onClick={sendMessage}>
            Send
          </button>
          {/* Anonymous mode button */}
          <button className="btn btn-primary" data-bs-toggle="button" style={{ marginLeft: 5 }} onClick={() => setAnonymous(prev => !prev)}>
            {anonymous ? "Anonymous: On" : "Anonymous: Off"}
          </button>
        </div>
      </div>
    </>
  );
};

export default LiveClass;
