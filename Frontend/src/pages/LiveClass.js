import React, { useEffect, useRef, useState } from "react";
import { FaPaperclip } from "react-icons/fa";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import { BACKEND_WS } from "../config.js";
import { useParams } from 'react-router-dom';
import { apiFetch } from "../utils/apiFetch";
import { getItem } from "../utils/localStorage";

const LiveClass = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const socket = useRef(null);
  const [username, setUsername] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const fileInputRef = useRef(null);
  // Handle file upload
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      // Send file as base64 string (or just file name/type for metadata)
      const messagejson = {
        name: username,
        senderId: userId,
        conversationId: conversationId,
        file: {
          name: file.name,
          type: file.type,
          data: reader.result
        }
      };
      socket.current.send(JSON.stringify(messagejson));
    };
    reader.readAsDataURL(file);
    // Reset input so same file can be uploaded again if needed
    e.target.value = "";
  };
  const [userId, setUserId] = useState();
  const { conversationId } = useParams(); // <- read the room id from URL!
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [recording, setRecording] = useState(false);
  const [recordedMessages, setRecordedMessages] = useState([]);
  const [showLectureNameModal, setShowLectureNameModal] = useState(false);
  const [lectureName, setLectureName] = useState("");
  const [showPastLectures, setShowPastLectures] = useState(false);
  const [pastLectures, setPastLectures] = useState([]);
  const baseRole = getItem("baseRole");

  useEffect(() => {
    // Fetch Previous messages from database and display them in the chat window
    const fetchPreviousMessages = async () => {
      try {
        const response = await apiFetch(`/api/messages/conversation/${conversationId}`);
        const data = await response.json();
        console.log("Fetched previous messages:", data);
  
        // Pre-load previous messages
        setMessages(data.map(msg => {
          // If the message has a file, keep as object for display
          if (msg.file) {
            return {
              name: msg.username || msg.name,
              file: msg.file
            };
          }
          // Otherwise, keep as string with sender
          return JSON.stringify({ name: msg.username, message: msg.message });
        }));
        setLoadingHistory(false);
      } catch (error) {
        console.error("Failed to load previous messages", error);
      }
    };
  
    fetchPreviousMessages();
    // Connect to web socket
    socket.current = new WebSocket(BACKEND_WS + "/live-class");
    // Get the username for messages
    const savedUsername = getItem("username");

    // Check if user's data is saved. They shouldn't be allowed to access this page without it, but let's play it safe
    if (savedUsername) {
      setUsername(savedUsername);
    } else {
      setUsername("Anonymous");
    }

    // Get userId from local storage for dto
    const savedUserId = getItem("id");
    setUserId(savedUserId);
    // console.log("Retrieved username from localStorage:", savedUserId); // Add this line to check
  
    // Recieve a message from socket
    socket.current.onmessage = (event) => {
      setMessages((prev) => {
        const newMessages = [...prev, event.data];
        // If recording, save the message
        if (recording) setRecordedMessages((rec) => [...rec, event.data]);
        return newMessages;
      });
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
    if (input.trim() !== "") {
      const messagejson = {
        name: username,
        senderId: userId,
        conversationId: conversationId,
        message: input
      };
      if (anonymous) {
        messagejson.name = "Anonymous";
      }
      socket.current.send(JSON.stringify(messagejson));
      setInput("");
    }
  };

  // Recording logic
  const handleRecord = () => {
    setRecording(true);
    setRecordedMessages([]);
  };
  const handleStopRecord = () => {
    setRecording(false);
    setShowLectureNameModal(true);
  };
  const handleSaveLecture = async () => {
    // Save lecture to backend (implement endpoint as needed)
    await apiFetch(`/api/lectures/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        conversationId,
        name: lectureName,
        messages: recordedMessages
      })
    });
    setShowLectureNameModal(false);
    setLectureName("");
    setRecordedMessages([]);
    // Optionally refresh past lectures
    fetchPastLectures();
  };
  const fetchPastLectures = async () => {
    const res = await apiFetch(`/api/lectures/${conversationId}`);
    if (res.ok) {
      const data = await res.json();
      setPastLectures(data);
    }
  };

  return (
    <>
      <Navbar />
      <div style={{ marginTop: 60 }} />
      <div className="container mt-5" style={{ marginBottom: 100 }}>
        <h2 className="mb-4">Chatroom</h2>
        <div className="d-flex mb-3" style={{ gap: 6 }}>
          {baseRole === "PROFESSOR" && !recording && (
            <button className="btn btn-danger btn-sm" onClick={handleRecord}>Record Lecture</button>
          )}
          {baseRole === "PROFESSOR" && recording && (
            <button className="btn btn-warning btn-sm" onClick={handleStopRecord}>Stop Recording</button>
          )}
          <button className="btn btn-secondary btn-sm" onClick={() => { setShowPastLectures((v) => !v); if (!showPastLectures) fetchPastLectures(); }}>
            Past Lectures
          </button>
        </div>
        <div className="border p-3 mb-3" style={{ height: "300px", overflowY: "scroll" }}>
          {messages.map((msg, idx) => {
            // If it's an object with file, show file
            if (msg && typeof msg === "object" && msg.file) {
              const { name, type, data } = msg.file;
              const isImage = type && type.startsWith("image/");
              return (
                <div key={idx} className="text-muted mb-2">
                  <strong>{msg.name || "User"}:</strong> {isImage ? (
                    <>
                      <a href={data} download={name} target="_blank" rel="noopener noreferrer">
                        <img src={data} alt={name} style={{ maxWidth: 120, maxHeight: 120, display: "block", margin: "6px 0" }} />
                      </a>
                      <div>
                        <a href={data} download={name} target="_blank" rel="noopener noreferrer">{name}</a>
                      </div>
                    </>
                  ) : (
                    <a href={data} download={name} target="_blank" rel="noopener noreferrer">{name}</a>
                  )}
                </div>
              );
            }
            // Otherwise, try to parse as JSON for sender/message
            let parsed = null;
            try {
              parsed = typeof msg === "string" ? JSON.parse(msg) : msg;
            } catch {
              parsed = null;
            }
            if (parsed && parsed.message) {
              return (
                <div key={idx} className="text-muted">
                  <strong>{parsed.name || "User"}:</strong> {parsed.message}
                </div>
              );
            }
            // Fallback: just show as string
            return (
              <div key={idx} className="text-muted">
                {typeof msg === "string" ? msg : JSON.stringify(msg)}
              </div>
            );
          })}
        </div>
        <div className="input-group align-items-center">
          <button
            className="btn btn-light"
            type="button"
            style={{ border: "none", fontSize: "1.2rem" }}
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
            title="Attach file"
          >
            <FaPaperclip />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
          <input
            type="text"
            className="form-control"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type a message..."
            style={{ marginLeft: 5 }}
          />
          <button className="btn btn-primary" onClick={sendMessage}>
            Send
          </button>
          <button className="btn btn-primary" style={{ marginLeft: 5 }} onClick={() => setAnonymous(prev => !prev)}>
            {anonymous ? "Anonymous: On" : "Anonymous: Off"}
          </button>
        </div>

        {/* Past Lectures Modal */}
        {showPastLectures && (
          <div className="modal show" style={{ display: "block", background: "rgba(0,0,0,0.3)" }}>
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Past Lectures</h5>
                  <button className="btn-close" onClick={() => setShowPastLectures(false)}></button>
                </div>
                <div className="modal-body" style={{ maxHeight: 400, overflowY: "auto" }}>
                  {pastLectures.length === 0 && <div>No past lectures found.</div>}
                  {pastLectures.map((lecture, idx) => (
                    <div key={idx} className="mb-3">
                      <strong>{lecture.name}</strong>
                      <div className="border p-2 mt-1" style={{ background: "#f8f9fa" }}>
                        {lecture.messages && lecture.messages.map((msg, i) => (
                          <div key={i} className="text-muted">{msg}</div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="modal-footer">
                  <button className="btn btn-secondary" onClick={() => setShowPastLectures(false)}>Close</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Lecture Name Modal */}
        {showLectureNameModal && (
          <div className="modal show" style={{ display: "block", background: "rgba(0,0,0,0.3)" }}>
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Name the Lecture</h5>
                </div>
                <div className="modal-body">
                  <input
                    type="text"
                    className="form-control"
                    value={lectureName}
                    onChange={e => setLectureName(e.target.value)}
                    placeholder="Lecture Name"
                  />
                </div>
                <div className="modal-footer">
                  <button className="btn btn-primary" onClick={handleSaveLecture} disabled={!lectureName.trim()}>Save</button>
                  <button className="btn btn-secondary" onClick={() => setShowLectureNameModal(false)}>Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default LiveClass;
