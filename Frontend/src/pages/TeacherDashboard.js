import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "../styles/Dashboard.css";

const TeacherDashboard = () => {
  const [classDetails, setClassDetails] = useState({
    name: "",
    subject: "",
    description: "",
  });
  const [classes, setClasses] = useState([]);
  const [username, setUsername] = useState(""); // State to hold the username

  useEffect(() => {
    const savedUsername = localStorage.getItem("username");
    console.log("Retrieved username from localStorage:", savedUsername); // Add this line to check
    if (savedUsername) {
      setUsername(savedUsername);
    }
  }, []);

  const createClass = (event) => {
    event.preventDefault();
    if (
      !classDetails.name ||
      !classDetails.subject ||
      !classDetails.description
    )
      return;

    setClasses([...classes, classDetails]);
    setClassDetails({ name: "", subject: "", description: "" });
    alert("Class created successfully!");
  };

  return (
    <div className="dashboard-container">
      {/* Navbar */}
      {/* not in use currently */}
      {/* <nav className="navbar navbar-expand-lg navbar-light bg-light fixed-top">
        <Link className="navbar-brand" to="/">
          SmartClass
        </Link>
        <ul className="navbar-nav ms-auto">
          <li className="nav-item">
            <span className="navbar-text me-3">{username ? `${username}'s` : "Teacher"} Dashboard</span>
          </li>
        </ul>
      </nav> */}

      {/* Teacher Dashboard */}
      <div className="container">
        <div className="dashboard-header">
          <h2>{username ? `${username}'s` : "Teacher"} Dashboard</h2>
          <button
            className="create-class-btn"
            data-bs-toggle="modal"
            data-bs-target="#createClassModal"
          >
            Create a Class
          </button>
        </div>

        {/* Class List */}
        <div className="class-list">
          {classes.map((classItem, index) => (
            <div key={index} className="class-card">
              <h5>{classItem.name}</h5>
              <p>Subject: {classItem.subject}</p>
              <p>Description: {classItem.description}</p>
              <button className="btn btn-info">Manage Class</button>
            </div>
          ))}
        </div>
      </div>

      {/* Create Class Modal */}
      <div className="modal fade" id="createClassModal">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Create a New Class</h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
              ></button>
            </div>
            <div className="modal-body">
              <form onSubmit={createClass}>
                <div className="form-group">
                  <label>Class Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={classDetails.name}
                    onChange={(e) =>
                      setClassDetails({ ...classDetails, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Subject</label>
                  <input
                    type="text"
                    className="form-control"
                    value={classDetails.subject}
                    onChange={(e) =>
                      setClassDetails({
                        ...classDetails,
                        subject: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Class Description</label>
                  <textarea
                    className="form-control"
                    value={classDetails.description}
                    onChange={(e) =>
                      setClassDetails({
                        ...classDetails,
                        description: e.target.value,
                      })
                    }
                    rows="3"
                    required
                  ></textarea>
                </div>
                <button type="submit" className="btn btn-primary mt-3">
                  Create Class
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
