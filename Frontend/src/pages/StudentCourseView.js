import React, { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";

import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import ForumSection from "../components/ClassManagement/ForumSection";
import "../styles/ClassManagement.css";
import { BACKEND_URL } from "../config";
import { apiFetch } from "../utils/apiFetch";
import { getItem } from "../utils/localStorage";
import StudentsList from "./tabs/StudentsList";
import { useNavigate } from "react-router-dom";

const StudentCourseView = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const userId = parseInt(getItem("id"));
  
  // Initialize activeTab from localStorage or default to "announcements"
  const getInitialTab = () => {
    if (location.state?.activeTab) {
      return location.state.activeTab;
    }
    const savedTab = localStorage.getItem(`courseView_${courseId}_activeTab`);
    return savedTab || "announcements";
  };
  
  const [activeTab, setActiveTab] = useState(getInitialTab());
  const [quizzes, setQuizzes] = useState([]);
  const [quizAttempts, setQuizAttempts] = useState({});
  const [classData, setClassData] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  // Handle activeTab from navigation state
  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
      localStorage.setItem(`courseView_${courseId}_activeTab`, location.state.activeTab);
      // Clear the state to prevent it from persisting on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state, courseId]);
  
  // Save activeTab to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(`courseView_${courseId}_activeTab`, activeTab);
  }, [activeTab, courseId]);

  // Fetch functions
  const fetchClassData = async () => {
    try {
      const response = await apiFetch(`/api/course/info/${courseId}`);
      if (response.ok) {
        const data = await response.json();
        setClassData(data);
      } else {
        setClassData({ failed: true });
      }
    } catch (error) {
      setClassData({ failed: true });
    }
  };

  const fetchMaterials = async () => {
    try {
      const res = await apiFetch(`/api/class/materials/${courseId}`);
      if (res.ok) {
        const data = await res.json();
        setMaterials(data);
      }
    } catch (err) {}
  };

  const fetchAnnouncements = async () => {
    try {
      const res = await apiFetch(`/api/class/announcements/${courseId}`);
      if (res.ok) {
        const data = await res.json();
        setAnnouncements(data);
      }
    } catch (err) {}
  };

  // Initial data fetch
  useEffect(() => {

    const fetchQuizzes = async () => {
      try {
        const res = await apiFetch(`/api/quiz/course/${courseId}/published`);
        if (res.ok) {
          const data = await res.json();
          setQuizzes(data);

          // Fetch attempts for each quiz
          const attemptsMap = {};
          for (const quiz of data) {
            try {
              const attemptRes = await apiFetch(`/api/quiz/student/${userId}/quiz/${quiz.id}/attempts`);
              if (attemptRes.ok) {
                const attempts = await attemptRes.json();
                // Only use completed attempts
                const completedAttempt = attempts.find(a => a.completedAt);
                if (completedAttempt) {
                  attemptsMap[quiz.id] = completedAttempt;
                }
              }
            } catch (err) {
              console.error(`Error fetching attempts for quiz ${quiz.id}:`, err);
            }
          }
          setQuizAttempts(attemptsMap);
        }
      } catch (err) {
        console.error("Error fetching quizzes:", err);
      }
    };

    fetchClassData();
    fetchMaterials();
    fetchAnnouncements();
    fetchQuizzes();
  }, [courseId]);

  // Auto-refresh announcements when on announcements tab
  useEffect(() => {
    if (activeTab === "announcements") {
      const interval = setInterval(() => {
        fetchAnnouncements();
      }, 5000); // Refresh every 5 seconds

      return () => clearInterval(interval);
    }
  }, [activeTab, courseId]);

  // auto-refresh quizzes
  useEffect(() => {
    if (activeTab === "quizzes") {
      const interval = setInterval(() => {
        // Re-fetch quizzes and attempts
        const fetchQuizzes = async () => {
          try {
            const res = await apiFetch(`/api/quiz/course/${courseId}/published`);
            if (res.ok) {
              const data = await res.json();
              setQuizzes(data);
            }
          } catch (err) {
            console.error("Error fetching quizzes:", err);
          }
        }
      }, 5000);
    }
  }, [activeTab, courseId, userId]);

 const handleUnenroll = async (courseId) => {
  try {
    const response = await apiFetch(`/api/course/unenroll`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: userId,  // Use the userId passed explicitly
        courseId: courseId  // Use the courseId passed explicitly
      }),
    });

    if (response.ok) {
      alert("You have successfully unenrolled from the course.");
      setTimeout(() => {
        navigate("/student-dashboard"); // Navigate to the student dashboard after unenrolling
      }, 500); // Give the reload some time before navigating
    } else {
      alert("Failed to unenroll. Please try again later.");
    }
  } catch (error) {
    console.error("Error unenrolling from course:", error);
    alert("An error occurred. Please try again later.");
  }
};


  if (!classData) {
    return <div className="text-center mt-5">Loading class details...</div>;
  }

  const currentUser = {
    fullName: getItem("username") || "Unknown Student",
  };

  return (
    <>
      <Navbar />
      <div className="bg-light2 min-vh-100 pt-5">
        <div className="container py-5 mt-5">
        <div className="d-flex justify-content-between align-items-center mb-42">
          <h2 className="fw-bold2 text-primary2">{classData.courseName || "Class Name"}</h2>
          <div style={{ flexShrink: 0 }}>
            <Link to={`/class/${classData.courseId}/live-chat/${classData.conversationId}`} className="btn btn-primary btn-live-chat">Live-Chat</Link>
          </div>
        </div>

        <ul className="nav nav-tabs mb-3">
          {["announcements", "q&a", "discussion", "quizzes", "students", "materials", "settings"].map((tab) => (
            <li key={tab} className="nav-item">
              <button
                className={`nav-link ${activeTab === tab ? "active" : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === "q&a" ? "Lecture Questions" : tab === "discussion" ? "Discussion" : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            </li>
          ))}
        </ul>

        {activeTab === "announcements" && (
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="fw-bold2 mb-3">Course Announcements</h5>
            {announcements.length === 0 ? (
              <p className="text-muted">No announcements posted yet.</p>
            ) : (
              announcements.map((a) => (
                <div key={a.id} className="border rounded p-3 mb-3 shadow-sm">
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="flex-grow-1">
                      <strong className="d-block mb-2">{a.title}</strong>
                      <p className="mb-2">{a.content}</p>
                      <small className="text-muted">
                        {a.createdAt && `Posted: ${new Date(a.createdAt).toLocaleString()}`}
                      </small>
                    </div>
                    <div className="text-muted small ms-3">
                      <i className="bi bi-person-circle"></i> {a.realName || `Teacher ${a.teacherId}`}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "q&a" && (
          <ForumSection
            user={currentUser}
            classId={courseId}
            isActive={activeTab === "q&a"}
            forumType="qa"
          />
        )}

        {activeTab === "discussion" && (
          <ForumSection
            user={currentUser}
            classId={courseId}
            isActive={activeTab === "discussion"}
            forumType="discussion"
          />
        )}

        {activeTab === "quizzes" && (
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="fw-bold mb-3">Available Quizzes</h5>
            {quizzes.length === 0 ? (
              <p className="text-muted">No quizzes available yet.</p>
            ) : (
              <div className="row">
                {quizzes.map((quiz) => (
                  <div key={quiz.id} className="col-md-6 mb-3">
                    <div className="card h-100">
                      <div className="card-body">
                        <h6 className="card-title fw-bold">{quiz.quizName}</h6>
                        <p className="card-text text-muted">
                          {Array.isArray(quiz.questions) && quiz.questions.length > 0
                            ? `${quiz.questions.length} question${quiz.questions.length !== 1 ? 's' : ''}`
                            : (typeof quiz.questionsCount === 'number' && quiz.questionsCount > 0)
                              ? `${quiz.questionsCount} question${quiz.questionsCount !== 1 ? 's' : ''}`
                              : '0 questions'}
                        </p>
                        {quizAttempts[quiz.id] ? (
                          <button 
                            className="btn btn-success btn-sm"
                            onClick={() => navigate(`/quiz/results/${quizAttempts[quiz.id].id}`)}
                          >
                            <i className="bi bi-check-circle"></i> View Results
                          </button>
                        ) : (
                          <button 
                            className="btn btn-primary btn-sm"
                            onClick={() => navigate(`/quiz/take/${quiz.id}/${userId}`)}
                          >
                            <i className="bi bi-play"></i> Take Quiz
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "students" && (
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="fw-bold mb-3">Enrolled Students</h5>
            <StudentsList students={classData?.enrolledUsers || []} />
          </div>
        )}

        {activeTab === "materials" && (
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="fw-bold mb-3">Course Materials</h5>
            {materials.length === 0 ? (
              <div className="text-center p-4">
                <i className="bi bi-folder-x" style={{ fontSize: '3rem', color: '#6c757d' }}></i>
                <p className="text-muted mt-2">No materials available yet.</p>
              </div>
            ) : (
              <div className="row">
                {materials.map((material) => {
                  const getFileIcon = (fileType) => {
                    if (fileType.includes('image')) return '🖼️';
                    if (fileType.includes('pdf')) return '📄';
                    if (fileType.includes('video')) return '🎥';
                    return '📁';
                  };

                  const formatFileSize = (bytes) => {
                    if (!bytes) return 'Unknown size';
                    if (bytes < 1024) return bytes + ' B';
                    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
                    return (bytes / 1048576).toFixed(1) + ' MB';
                  };

                  return (
                    <div key={material.id} className="col-md-6 col-lg-4 mb-3">
                      <div className="card h-100">
                        <div className="card-body">
                          <div className="d-flex align-items-center mb-2">
                            <span style={{ fontSize: '1.5rem' }} className="me-2">
                              {getFileIcon(material.fileType)}
                            </span>
                            <h6 className="card-title mb-0" title={material.fileName}>
                              {material.fileName.length > 20
                                ? material.fileName.substring(0, 20) + '...'
                                : material.fileName}
                            </h6>
                          </div>
                          <p className="card-text small text-muted">
                            Size: {formatFileSize(material.fileSize)}
                            <br />
                            {material.uploadDate && `Uploaded: ${new Date(material.uploadDate).toLocaleDateString()}`}
                          </p>
                          <div className="d-flex gap-2">
                            <a
                              href={`${BACKEND_URL}/api/class/view/${material.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-outline-primary btn-sm"
                              title="View file"
                            >
                              <i className="bi bi-eye"></i> View
                            </a>
                            <a
                              href={`${BACKEND_URL}/api/class/download/${material.id}`}
                              className="btn btn-outline-success btn-sm"
                              title="Download file"
                            >
                              <i className="bi bi-download"></i> Download
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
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
    </>
  );
};

export default StudentCourseView;
