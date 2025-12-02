import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";
import ConversationList from "../components/ConversationList";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../utils/apiFetch";
import { getSessionUser } from "../utils/getSessionUser";
import { getItem, setItem } from "../utils/localStorage";
import { loginUser } from "../utils/handleLogin";

const StudentDashboard = () => {
  const [classCode, setClassCode] = useState("");
  const [courseId, setCourseId] = useState("");
  const [enrolledClasses, setEnrolledClasses] = useState([]);
  const [username, setUsername] = useState("");
  const [userId, setUserId] = useState("");
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [conversations, setConversations] = useState([]);
  const navigate = useNavigate();
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    const initUser = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const email = urlParams.get("email");
      const name = urlParams.get("name");
      const id = urlParams.get("id");
      loginUser(email, "GLOBUS_SSO");

      // Globus redirect case
      if (email && name && id) {
        // Construct userPayload from URL params
        const userPayload = {
          id,
          username: name,
          email,
          baseRole: "STUDENT",
          realName: name,
          createdAt: new Date().toISOString(),
          roles: ["STUDENT"]
        };
        setItem("user", JSON.stringify(userPayload));
        setItem("id", userPayload.id);
        setItem("username", userPayload.username);
        setItem("email", userPayload.email);
        setItem("baseRole", userPayload.baseRole);
        setItem("realName", userPayload.realName);
        setItem("createdAt", userPayload.createdAt);
        setItem("roles", JSON.stringify(userPayload.roles));

        setUsername(name);
        setUserId(id);

        await fetchEnrollments(id);

        // Remove redirect params
        window.history.replaceState({}, document.title, window.location.pathname);

        setLoadingUser(false);
        return;
      }

      // Normal session restore
      try {
        const res = await apiFetch("/api/auth/me");
        if (res.ok) {
          const user = await res.json();
                loginUser(user.email,"GLOBUS_SSO");
                navigate("/student-dashboard");

          // Save everything
          setItem("username", user.username);
          setItem("id", user.id);

          await fetchEnrollments(user.id);
          setLoadingUser(false);
          return;
        }
      } catch (e) {
        console.warn("Session restore failed");
      }

      // LocalStorage fallback
      const savedUsername = getItem("username");
      const savedUserId = getItem("id");

      if (savedUsername) setUsername(savedUsername);
      if (savedUserId) {
        setUserId(savedUserId);
        await fetchEnrollments(savedUserId);
      }

      setLoadingUser(false);
    };

    initUser();
  }, []);

  // Function to fetch enrolled courses
  const fetchEnrollments = async (userId) => {
    try {
      const response = await apiFetch(`/api/course/enrollments/${userId}`);
      if (response.ok) {
        const data = await response.json();
        console.log("Fetched enrolled classes:", data);
        setEnrolledClasses(data);
      } else {
        console.error("Failed to fetch enrollments.");
      }
    } catch (error) {
      console.error("Error fetching enrollments:", error);
    }
  };

  const joinClass = async (event) => {
    event.preventDefault();
    if (classCode.trim() === "") return;

    const userIdStr = getItem("id");
    if (!userIdStr) {
      alert("User ID not found. Please log in again.");
      return;
    }

    const userId = parseInt(userIdStr);
    const role = "STUDENT";
    const courseCode = classCode.trim();

    if (isNaN(userId)) {
      alert("Invalid user ID. Please log in again.");
      return;
    }

    const payload = {
      userId: userId,
      courseCode: courseCode,
      role: role,
    };

    try {
      console.log("Joining class with payload:", payload);
      const response = await apiFetch(`/api/course/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Joined class:", data);
        setClassCode("");
        setCourseId("");
        alert("Successfully joined the class!");
        window.location.reload();
      } else {
        const errorData = await response.text();
        console.error("Failed to join class. Status:", response.status);
        console.error("Error response:", errorData);
        // alert("Failed to join class: " + errorData);
        window.location.reload();
      }
    } catch (error) {
      console.error("Error joining class:", error);
      // alert("Error joining class: " + error.message);
      window.location.reload();
    }
  };

  if (loadingUser) {
    return (
      <div className="dashboard-container" style={{ paddingTop: "100px", textAlign: "center" }}>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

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

          {/* Enrolled Classes */}
          <div className="class-list">
            {enrolledClasses.length > 0 ? (
              enrolledClasses.map((classItem, index) => (
                <div key={index} className="class-card">
                  <h5>{classItem.courseName}</h5>
                  {classItem.subject && <p><strong>Subject:</strong> {classItem.subject}</p>}
                  {!classItem.subject && <p className="text-muted"><em>Subject: Not set</em></p>}
                  {classItem.description && <p>{classItem.description}</p>}
                  <Link
                    to={`/class/${classItem.courseId}`}
                    className="view-class-btn"
                  >
                    View Class
                  </Link>
                </div>
              ))
            ) : (
              <p>No enrolled classes.</p>
            )}
          </div>
        </div>

        {/* Join Class Modal */}
        <div className="modal fade" id="joinClassModal">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Join a Class</h5>
                <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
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
                      placeholder="Enter the class code"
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