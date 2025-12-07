import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";
import { apiFetch } from "../utils/apiFetch";
import { getItem, setItem } from "../utils/localStorage";

const TeacherDashboard = () => {
  const [classDetails, setClassDetails] = useState({
    name: "",
    subject: "",
    description: "",
  });
  const [classes, setClasses] = useState([]);
  const [username, setUsername] = useState(""); // State to hold the username
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    const init = async () => {
      const savedUsername = getItem("username");
      const savedId = getItem("id");


      if (!savedId) {
        // Ensure Globus redirect finished
        try {
          const res = await apiFetch("/api/auth/me");
          if (res.ok) {
            const user = await res.json();
                      loginUser(user.email,"GLOBUS_SSO");
          }
        } catch (_) {}
      }

      const username = getItem("username");
      const userId = parseInt(getItem("id"));

      if (username) setUsername(username);

      if (userId) {
        const res = await apiFetch(`/api/course/enrollments/${userId}`);
        if (res.ok) {
          const data = await res.json();
          setClasses(data.map((item) => ({
            name: item.courseName,
            subject: item.subject,
            description: item.description,
            courseCode: item.courseCode,
            courseId: item.courseId,
            role: item.role,
          })));
        }
      }

      setLoadingUser(false);
    };

    init();
  }, []);

  const generateCourseCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const createClass = async (event) => {
    event.preventDefault();

    if (
      !classDetails.name ||
      !classDetails.subject ||
      !classDetails.description
    )
      return;

    const courseCode = generateCourseCode();
  const creatorId = parseInt(getItem("id"));

    const payload = {
      courseName: classDetails.name,
      courseCode: courseCode,
      creatorId: creatorId,
      subject: classDetails.subject,
      description: classDetails.description,
    };


    try {
      console.log(JSON.stringify(payload));
      const response = await apiFetch("/api/course/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
          const contentType = response.headers.get("content-type");
          const isJson = contentType && contentType.includes("application/json");
          const data = isJson ? await response.json() : await response.text();
          console.log("Course created:", data);


        // Optionally update class list or UI here
        setClasses([...classes, classDetails]);
        window.location.reload();
        // alert("Class created successfully!");
      } else {
        console.error("Failed to create course.");
        // alert("Failed to create class.");
      }
    } catch (error) {
      console.error("Error creating course:", error);
      alert("An error occurred while creating the class.");
    }

    setClassDetails({ name: "", subject: "", description: "" });
  };

  if (loadingUser) {
    return (
      <div className="dashboard-container" style={{ paddingTop: "100px", textAlign: "center" }}>
        <p>Loading your classes...</p>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="dashboard-container">
        {/* Teacher Dashboard */}
        <div className="container">
          <div className="dashboard-header">
          <h2>Dashboard</h2>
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
                <Link
                    to={`/manage/${classItem.courseId}`}
                    key={index}
                    className="class-card-link"
                    >
              <div className="class-card">
                <div className="class-card-header">
                  <h5 className="class-title mb-1">{classItem.name}</h5>
                </div>
                {classItem.courseCode && (
                    <p className="join-code-badge">
                      <strong>Join Code:</strong> {classItem.courseCode}
                    </p>
                )}

                {classItem.subject ? (
                    <p><strong>Subject:</strong> {classItem.subject}</p>
                    ) : (
                        <p className="text-muted"><em>Subject: Not set</em></p>
                )}
                {classItem.description && (
                    <p><strong>Description:</strong> {classItem.description}</p>
                )}
              </div>
            </Link>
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
                >✕</button>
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
                        setClassDetails({
                          ...classDetails,
                          name: e.target.value,
                        })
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
    </>
  );
};

export default TeacherDashboard;
