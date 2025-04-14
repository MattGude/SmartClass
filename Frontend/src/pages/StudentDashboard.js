import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";

const StudentDashboard = () => {
  const [classCode, setClassCode] = useState("");
  const [classes, setClasses] = useState([]);
  const [username, setUsername] = useState(""); // State to hold the username

  useEffect(() => {
    const savedUsername = localStorage.getItem("username");
    console.log("Retrieved username from localStorage:", savedUsername); // Add this line to check
    if (savedUsername) {
      setUsername(savedUsername);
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
      {/* not in use currently*/}
      {/* <nav className="navbar navbar-expand-lg navbar-light bg-light fixed-top">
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
      </nav> */}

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
      </div>

      <Navbar />
      <div className="dashboard-container">
        {/* Student Dashboard */}
        <div className="container">
          <div className="dashboard-header">
            <h2>Dashboard</h2>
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
      </div>
    </div>
  );
};

export default StudentDashboard;
