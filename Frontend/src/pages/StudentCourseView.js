import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import ForumSection from "../components/ClassManagement/ForumSection";
import "../styles/ClassManagement.css";
import { BACKEND_URL } from "../config";

const StudentCourseView = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("announcements");
  const [classData, setClassData] = useState(null);
  const userId = parseInt(localStorage.getItem("id"));

  useEffect(() => {
    const fetchClassData = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/course/info/${courseId}`);
        if (response.ok) {
          const data = await response.json();
          setClassData(data);
          console.log(data);
        } else {
          console.error("Failed to fetch class data");
          setClassData({ failed: true });
        }
      } catch (error) {
        console.error("Error fetching class data:", error);
        setClassData({ failed: true });
      }
    };
    fetchClassData();
  }, [courseId]);

 const handleUnenroll = async (courseId) => {
  const rawPass = prompt("Enter your course password to confirm unenrollment:");
  
  if (!rawPass) {
    return alert("Password is required to unenroll.");
  }

  try {
    const response = await fetch(`${BACKEND_URL}/api/course/unenroll`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: userId,  // Use the userId passed explicitly
        courseId: courseId,  // Use the courseId passed explicitly
        rawPass,
      }),
    });

    if (response.ok) {
      alert("You have successfully unenrolled from the course.");
      setTimeout(() => {
        navigate("/student-dashboard"); // Navigate to the student dashboard after unenrolling
      }, 500); // Give the reload some time before navigating
    } else {
      alert("Failed to unenroll. Please check the password and try again.");
    }
  } catch (error) {
    console.error("Error unenrolling from course:", error);
    alert("An error occurred. Please try again later.");
  }
};

  const renderStudents = (students) => {
    const studentList = students.filter((user) => user.courseRole === "STUDENT");

  if (studentList.length === 0) {
    return <p className="text-muted">No students enrolled yet.</p>;
  }

  return studentList.map((student) => (
    <div
      key={student.id}
      className="border-bottom py-2 d-flex justify-content-between align-items-center"
    >
      <div>
        <div>{student.username}</div>
        <small className="text-muted">{student.email}</small>
      </div>
      <span className="badge bg-primary">{student.courseRole}</span>
    </div>
  ));
  };

  if (!classData) {
    return <div className="text-center mt-5">Loading class details...</div>;
  }

  const currentUser = {
    fullName: localStorage.getItem("username") || "Unknown Student",
  };

  return (
    <div className="bg-light min-vh-100 pt-5">
      <Navbar />

      <div className="container py-5 mt-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold text-primary">{classData.courseName || "Class Name"}</h2>
            <p className="text-muted">Not currently tracked</p>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary">Students</button>
            <button className="btn btn-outline-secondary">Materials</button>
            <button
              className="btn btn-primary"
              data-bs-toggle="modal"
              data-bs-target="#createQuestionModal"
            >
              Create Question
            </button>
          </div>
        </div>

        {/* Tabs reordered: Announcements first */}
        <ul className="nav nav-tabs mb-3">
          {["announcements", "questions", "students", "materials", "settings"].map((tab) => (
            <li key={tab} className="nav-item">
              <button
                className={`nav-link ${activeTab === tab ? "active" : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            </li>
          ))}
        </ul>

        {activeTab === "announcements" && (
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="fw-bold mb-3">Course Announcements</h5>
            <p className="text-muted">No announcements posted yet.</p>
          </div>
        )}

        {activeTab === "questions" && (
          <ForumSection
            user={currentUser}
            classId={courseId}
          />
        )}

        {activeTab === "students" && (
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="fw-bold mb-3">Enrolled Students</h5>
            {renderStudents(classData.enrolledUsers)}
          </div>
        )}

        {activeTab === "materials" && (
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="fw-bold mb-3">Course Materials</h5>
            <p className="text-muted">Uploaded materials go here.</p>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="fw-bold mb-3 text-danger">Course Settings</h5>
            <p className="text-muted mb-3">If you no longer wish to participate in this course, you may unenroll below.</p>
            <button className="btn btn-outline-danger" onClick={() => handleUnenroll(classData.courseId)}>
              Unenroll from Course
            </button>
          </div>
        )}
      </div>

      <LoginModal />
    </div>
  );
};

export default StudentCourseView;
