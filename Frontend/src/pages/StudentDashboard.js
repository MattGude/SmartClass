import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";
import ConversationList from "../components/ConversationList";
import { useNavigate } from 'react-router-dom';

const StudentDashboard = () => {
  const [classCode, setClassCode] = useState("");
  const [classes, setClasses] = useState([]);
  const [username, setUsername] = useState(""); // State to hold the username
  const [userId, setUserId] = useState(""); // State to hold the username
  const [selectedConversation, setSelectedConversation] = useState(null); // Holds list of conversations for this student
  const [conversations, setConversations] = useState([]);
  const navigate = useNavigate(); // Navigates to the live class page when link is clicked

  useEffect(() => {
    // Get username and userId from storage and save them to local variables username and userId
    const savedUsername = localStorage.getItem("username");
    const savedUserId = localStorage.getItem("id");
    if (savedUsername) {
      setUsername(savedUsername);
    }
    if (savedUserId) {
      setUserId(savedUserId);
    }
  }, []);

  const joinClass = (event) => {
    event.preventDefault();
    if (classCode.trim() === "") return;

    setClasses([...classes, classCode]);
    setClassCode("");
    alert("Successfully joined the class!");
  };

  return (
    <div className="dashboard-container">
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-light bg-light fixed-top">
        <Link className="navbar-brand" to="/">
          SmartClass
        </Link>
        <ul className="navbar-nav ms-auto">
          <li className="nav-item">
            <span className="navbar-text me-3">
              {username ? `${username}'s` : "Student"} Dashboard
            </span>
          </li>
        </ul>
      </nav>

      <Navbar />
      <div className="dashboard-container">
        {/* Student Dashboard */}
        <div className="container">
          <div className="dashboard-header">
            <h2>{username ? `${username}'s` : "Student"} Dashboard</h2>
            <button
              className="join-class-btn"
              data-bs-toggle="modal"
              data-bs-target="#joinClassModal"
            >
              Join a Class
            </button>
          </div>

          {/* Class List */}
          <div className="class-list">
            {classes.map((code, index) => (
              <div key={index} className="class-card">
                <h5>Class Code: {code}</h5>
                <button className="btn btn-info">View Class</button>
              </div>
            ))}
          </div>
        </div>

        {/* Join Class Modal */}
        <div className="modal fade" id="joinClassModal">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Join a Class</h5>
                <button
                  type="button"
                  className="btn-close"
                  data-bs-dismiss="modal"
                ></button>
              </div>
              <div className="modal-body">
                <form onSubmit={joinClass}>
                  <div className="form-group">
                    <label>Class Code</label>
                    <input
                      type="text"
                      className="form-control"
                      value={classCode}
                      onChange={(e) => setClassCode(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary mt-3">
                    Join Class
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
        {/* Joinable Live Lectures */}
        <div id="lectures">
          <h1>Live Chat</h1>

          {!selectedConversation ? (
            <ConversationList
              userId={userId}
              onSelect={(conv) => {
                console.log("Joining conversation:", conv);
                // setSelectedConversation(conv);
                navigate(`/live-class/${conv.id}`);
              }}
            />
          ) : (
            <div>
              <h2>Chatroom: {selectedConversation.title}</h2>
              {/* Replace with WebSocketChatRoom component */}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
