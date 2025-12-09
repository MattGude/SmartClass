import React, { useEffect, useRef, useState } from "react";
import { FaPaperclip, FaArrowLeft } from "react-icons/fa";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import { BACKEND_WS } from "../config.js";
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch } from "../utils/apiFetch";
import { getItem } from "../utils/localStorage";

const LiveClass = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const socket = useRef(null);
  const [username, setUsername] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const [userId, setUserId] = useState();
  const { conversationId, courseId } = useParams(); // <- read the room id and course/class id from URL!
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [recording, setRecording] = useState(false);
  const [recordingStartTime, setRecordingStartTime] = useState(null);
  const [showLectureNameModal, setShowLectureNameModal] = useState(false);
  const [lectureName, setLectureName] = useState("");
  const [showPastLectures, setShowPastLectures] = useState(false);
  const [pastLectures, setPastLectures] = useState([]);
  const [selectedLecture, setSelectedLecture] = useState(null);
  const baseRole = getItem("baseRole");

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    let isCancelled = false;
    let reconnectDelay = 1000;
    const fetchPreviousMessages = async () => {
      try {
        const response = await apiFetch(`/api/messages/conversations/${conversationId}`);
        const data = await response.json();
        console.log("Fetched previous messages:", data);
        setMessages(data.map(msg => {
          if (msg.file) {
            return {
              name: msg.username || msg.name,
              file: msg.file,
            };
          }
          return JSON.stringify({
            name: msg.username,
            message: msg.message
          });
        }));
        setLoadingHistory(false);
      } catch (error) {
        console.error("Failed to load messages", err);
        setLoadingHistory(false);
      } 
    };

    const connectWebSocket = () => {
      if (isCancelled) return;
      const ws = new WebSocket(BACKEND_WS);
      socket.current = ws;
      ws.onopen = () => {
        console.log("WS Connected");
        reconnectDelay = 1000;
        const savedUsername = getItem("username") || "Anonymous";
        const savedUserId = getItem("id");
        setUsername(savedUsername);
        setUserId(savedUserId);
        ws.send(JSON.stringify({
          type: "JOIN",
          conversationId: parseInt(conversationId),
          userId: parseInt(savedUserId)
        }));
      };
      ws.onmessage = (event) => {
        let messageData;
        try {
          messageData = JSON.parse(event.data);
        } catch (error) {
          messageData = event.data;
        }
        // If message is a clear chat command, clear for all participants
        if (messageData && typeof messageData === "object") {
          if (messageData.type === "CLEAR_CHAT") {
            setMessages([]);
            return;
          }
          if (messageData.type === "START_RECORDING") {
            setRecording(true);
            setRecordingStartTime(new Date());
            if (messageData.lectureName) {
              setLectureName(messageData.lectureName);
            }
            return;
          }
          if (messageData.type === "STOP_RECORDING") {
            setRecording(false);
            setRecordingStartTime(null);
            return;
          }
          if (messageData.type === "RECORDING_STATUS") {
            const isRecording = messageData.isRecording === true;
            setRecording(isRecording);
            if (isRecording && messageData.lectureName) {
              setLectureName(messageData.lectureName);
              setRecordingStartTime(new Date());
            }
            return;
          }
        }
        setMessages((prev) => [...prev, messageData]);
    };
      ws.onerror = (error) => {
        console.error("WS error:", error);
      };
    // Close connection
    ws.onclose = () => {
      console.log("WS closed");
      if (!isCancelled) {
        setTimeout(() => {
          reconnectDelay = Math.min(reconnectDelay * 2, 30000);
          connectWebSocket();
          }, reconnectDelay);
        }
      };
    };
    fetchPreviousMessages();
    connectWebSocket();

    return () => {
      isCancelled = true;
      if (socket.current) {
        socket.current.close();
      }
    };
  }, [conversationId]);

  // Handle file upload (local only)
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!username || !userId) {
      alert("User data not loaded. Please refresh the page.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      // Create file object for display (local only)
      const fileObject = {
        name: username,
        senderId: userId,
        conversationId: conversationId,
        file: {
          name: file.name,
          type: file.type,
          data: reader.result
        }
      };
      // Add to messages (local only)
      setMessages((prev) => [...prev, fileObject]);
    };
    reader.readAsDataURL(file);
    // Reset input
    e.target.value = "";
  };

  // Sending message to socket
  const sendMessage = () => {
    if (input.trim() !== "") {
      const messagejson = {
        name: anonymous ? "Anonymous" : username,
        senderId: userId,
        conversationId: parseInt(conversationId),
        message: input
      };

      if (socket.current && socket.current.readyState === WebSocket.OPEN) {
        socket.current.send(JSON.stringify(messagejson));
        setInput("");
      }
      else {
        alert("WS not connected. Refresh page!");
      }
    }
  };

  const handleRecord = () => {
    setShowLectureNameModal(true);
  };

  // Recording logic
  const handleStartRecord = () => {
    if (!lectureName.trim()) {
      alert("Please enter lecture name!");
      return;
    }
    const startMessage = {
      type: "START_RECORDING",
      conversationId: parseInt(conversationId),
      lectureName: lectureName,
      name: "System",
      senderId: userId,
      message: 'Starting lecture:  "${lectureName}", All messages will be recorded'
    };
    if (socket.current && socket.current.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify(startMessage));
      setShowLectureNameModal(false);
    } else {
      alert("WS is not connected. Refresh the page!");
    }
  };

  const handleStopRecord = async () => {
    if (!lectureName.trim() || !recordingStartTime) {
      alert("Recording data missing");
      return;
    }
    const endTime = new Date();
    const stopMessage = {
      type: "STOP_RECORDING",
      conversationId: parseInt(conversationId),
      name: "System",
      senderId: userId,
      message: `Lecture "${lectureName}" has been saved!`
    };
    if (socket.current && socket.current.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify(stopMessage));
    }
    try {
      const response = await apiFetch('/api/lectures/save', {
        method: "POST",
        headers : { "Content-Type" : "application/json"},
        body: JSON.stringify({
          conversationId: parseInt(conversationId),
          classId: parseInt(courseId),
          name: lectureName,
          startTime: recordingStartTime.toISOString(),
          endTime: endTime.toISOString(),
          messages: []
        })
      });
      if (!response.ok) {
        console.error("Failed to save lecture:", response.status, response.statusText);
        const errorData = await response.json().catch(() => ({}));
        console.error("Error Details:", errorData);
        alert("Failed to save lecture. Check console.");
      }
      else {
        alert("Lecture saved!");
        fetchPastLectures();
      }
    } catch (error) {
      console.error("Error saving lecture:", error);
      alert("Error saving lecture:" + error.message);
    }
    setLectureName("");
    setRecordingStartTime(null);
  };
  const fetchPastLectures = async () => {
    try {
      const res = await apiFetch(`/api/lectures/conversation/${conversationId}/class/${courseId}`);
      if (res.ok) {
        const data = await res.json();
        setPastLectures(data);
      }
    } catch (error) {
      console.error("Error fetching past lectures:", error);
    }

  };

  return (
    <>
      <Navbar />
      <div style={{ marginTop: 60 }} />
      <div className="container mt-5" style={{ marginBottom: 100 }}>
        <h2 className="mb-4" style={{ color: "white" }}>Chatroom</h2>
        <div className="d-flex mb-3" style={{ gap: 6 }}>
          <button
            className="btn btn-outline-secondary"
            style={{ padding: "0.375rem 0.75rem" }}
            onClick={() => {
              if (baseRole === "PROFESSOR") {
                navigate(`/manage/${courseId}`);
              } else {
                navigate(`/class/${courseId}`);
              }
            }}
            title="Back to Course"
          >
            <FaArrowLeft />
          </button>
          {baseRole === "PROFESSOR" && !recording && (
            <button className="btn btn-success btn-sm" onClick={handleRecord}>Record Lecture</button>
          )}
          {baseRole === "PROFESSOR" && recording && (
            <button className="btn btn-danger btn-sm" onClick={handleStopRecord}>Stop Recording</button>
          )}
          {/* Clear Chat button removed */}
          <button className="btn btn-info btn-sm" onClick={() => { setShowPastLectures((v) => !v); if (!showPastLectures) fetchPastLectures(); }}>
            Past Lectures
          </button>
        </div>
        <div className="border p-3 mb-3" style={{ height: "300px", overflowY: "scroll", backgroundColor: "#f1e9d2" }} ref={messagesContainerRef}>
          {messages.map((msg, idx) => {
            // If it's an object with file, show file (local only)
            if (msg && typeof msg === "object" && msg.file) {
              const { name, type, data } = msg.file;
              const isImage = type && type.startsWith("image/");
              const isVideo = type && type === "video/mp4";
              if (isImage) {
                return (
                  <div key={idx} className="text-muted mb-2">
                    <strong>{msg.name || "User"}:</strong>
                    <a href={data} target="_blank" rel="noopener noreferrer">
                      <img src={data} alt={name} style={{ maxWidth: 120, maxHeight: 120, display: "block", margin: "6px 0" }} />
                    </a>
                    <div>
                      <a href={data} download={name} target="_blank" rel="noopener noreferrer">{name}</a>
                    </div>
                  </div>
                );
              } else if (isVideo) {
                return (
                  <div key={idx} className="text-muted mb-2">
                    <strong>{msg.name || "User"}:</strong>
                    <video style={{ maxWidth: 200, maxHeight: 150, display: "block", margin: "6px 0" }} controls>
                      <source src={data} type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                    <div>
                      <a href={data} download={name} target="_blank" rel="noopener noreferrer">{name}</a>
                    </div>
                  </div>
                );
              } else {
                return (
                  <div key={idx} className="text-muted mb-2">
                    <strong>{msg.name || "User"}:</strong>
                    <a href={data} download={name} target="_blank" rel="noopener noreferrer">{name}</a>
                  </div>
                );
              }
            }
            // Otherwise, try to parse as JSON for sender/message
            let parsed = null;
            try {
              parsed = typeof msg === "string" ? JSON.parse(msg) : msg;
            } catch {
              parsed = null;
            }
            
            // Check if parsed has a file property
            if (parsed && parsed.file) {
              const { name, type, url } = parsed.file;
              const isImage = type && type.startsWith("image/");
              return (
                <div key={idx} className="text-muted mb-2">
                  <strong>{parsed.name || "User"}:</strong> {isImage ? (
                    <>
                      <a href={url} download={name} target="_blank" rel="noopener noreferrer">
                        <img src={url} alt={name} style={{ maxWidth: 120, maxHeight: 120, display: "block", margin: "6px 0" }} />
                      </a>
                      <div>
                        <a href={url} download={name} target="_blank" rel="noopener noreferrer">{name}</a>
                      </div>
                    </>
                  ) : (
                    <a href={url} download={name} target="_blank" rel="noopener noreferrer">{name}</a>
                  )}
                </div>
              );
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
            style={{ 
              marginLeft: 5,
              backgroundColor: '#f1e9d2',
              border: '1px solid var(--primary-200)',
              borderRadius: 'var(--radius-md)',
              padding: '0.75rem',
              transition: 'all var(--transition-base)',
              boxShadow: 'var(--shadow-sm)'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = 'var(--primary-600)';
              e.target.style.boxShadow = 'var(--shadow-md)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'var(--primary-200)';
              e.target.style.boxShadow = 'var(--shadow-sm)';
            }}
          />
          <button className="btn btn-primary" onClick={sendMessage}>
            Send
          </button>
          <button className={`btn ${anonymous ? 'btn-success' : 'btn-warning'}`} style={{ marginLeft: 5 }} onClick={() => setAnonymous(prev => !prev)}>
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
                  <button className="btn-close" onClick={() => { setShowPastLectures(false); setSelectedLecture(null); }}></button>
                </div>
                <div className="modal-body" style={{ maxHeight: 400, overflowY: "auto" }}>
                  {selectedLecture ? (
                    <>
                      <button className="btn btn-sm btn-secondary mb-3" onClick={() => setSelectedLecture(null)}>← Back to Lectures</button>
                      <h6>{selectedLecture.name}</h6>
                      <div className="border p-2 mt-1" style={{ background: "#f8f9fa" }}>
                        {selectedLecture.messages && selectedLecture.messages.length > 0 ? (
                          selectedLecture.messages.map((msg, i) => (
                            <div key={i} className="text-muted mb-2">{msg}</div>
                          ))
                        ) : (
                          <div className="text-muted">No messages in this lecture.</div>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      {pastLectures.length === 0 && <div>No past lectures found.</div>}
                      {pastLectures.map((lecture, idx) => (
                        <div key={idx} className="mb-2">
                          <button 
                            className="btn btn-outline-primary btn-sm w-100 text-start"
                            onClick={() => setSelectedLecture(lecture)}
                          >
                            {lecture.name}
                          </button>
                        </div>
                      ))}
                    </>
                  )}
                </div>
                <div className="modal-footer">
                  <button className="btn btn-secondary" onClick={() => { setShowPastLectures(false); setSelectedLecture(null); }}>Close</button>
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
                  <button className="btn btn-primary" onClick={handleStartRecord} disabled={!lectureName.trim()}>Start Recording</button>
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
