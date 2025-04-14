import React, { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";

const StudentDashboard = () => {
  const [classCode, setClassCode] = useState("");
  const [classes, setClasses] = useState([]);

  const joinClass = (event) => {
    event.preventDefault();
    if (classCode.trim() === "") return;

    setClasses([...classes, classCode]);
    setClassCode("");
    alert("Successfully joined the class!");
  };

  return (
    <>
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
    </>
  );
};

export default StudentDashboard;
