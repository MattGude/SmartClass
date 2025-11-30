import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import ForumSection from "../components/ClassManagement/ForumSection";
import "../styles/ClassManagement.css";
import ConversationList from "../components/ConversationList";
import { BACKEND_URL, BACKEND_WS } from "../config";
import { apiFetch } from "../utils/apiFetch";
import { getItem } from "../utils/localStorage";
import StudentsList from "./tabs/StudentsList";
import TakeQuiz from "./TakeQuiz";
import { useNavigate } from "react-router-dom";

const StudentCourseView = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("announcements");
  const [quizzes, setQuizzes] = useState([]);
  const [quizSubmissions, setQuizSubmissions] = useState({});
  const [classData, setClassData] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const userId = parseInt(getItem("id"));

  useEffect(() => {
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
    fetchClassData();

    const fetchMaterials = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/class/materials/${courseId}`);
        if (res.ok) {
          const data = await res.json();
          setMaterials(data);
        }
      } catch (err) {}
    };

    const fetchAnnouncements = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/class/announcements/${courseId}`);
        if (res.ok) {
          const data = await res.json();
          setAnnouncements(data);
        }
      } catch (err) {}
    };

    const fetchQuizzes = async () => {
      try {
        const res = await apiFetch(`/api/quiz/course/${courseId}`);
        if (res.ok) {
          let data = await res.json();
          // Sort quizzes by createdAt descending (latest first)
          data = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          // Format createdAt as MM/DD/YYYY
          data = data.map(q => {
            if (q.createdAt) {
              const d = new Date(q.createdAt);
              q.createdAtFormatted = `${(d.getMonth()+1).toString().padStart(2, '0')}/${d.getDate().toString().padStart(2, '0')}/${d.getFullYear()}`;
            }
            return q;
          });
          setQuizzes(data);

          // Fetch submissions for each quiz for this user
          const submissions = {};
          await Promise.all(
            data.map(async (quiz) => {
              try {
                const res = await apiFetch(`/api/quiz/${quiz.id}/submission/${userId}`);
                if (res.ok) {
                  const submission = await res.json();
                  submissions[quiz.id] = submission;
                }
              } catch {}
            })
          );
          setQuizSubmissions(submissions);
        }
      } catch (err) {}
    };

    fetchClassData();
    fetchMaterials();
    fetchAnnouncements();
    fetchQuizzes();
  }, [courseId]);

 const handleUnenroll = async (courseId) => {
  const rawPass = prompt("Enter your account password to confirm unenrollment:");
  
  if (!rawPass) {
    return alert("Password is required to unenroll.");
  }

  try {
    const response = await apiFetch(`/api/course/unenroll`, {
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


  if (!classData) {
    return <div className="text-center mt-5">Loading class details...</div>;
  }

  const currentUser = {
    fullName: getItem("username") || "Unknown Student",
  };

  return (
    <div className="bg-light min-vh-100 pt-5">
      <Navbar />

      <div className="container py-5 mt-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold text-primary">{classData.courseName || "Class Name"}</h2>
          <div style={{ flexShrink: 0 }}>
            <Link to={`/class/${classData.courseId}/live-chat/${classData.courseId}`} className="btn btn-primary btn-live-chat">Live-Chat</Link>
          </div>
        </div>

        {/* Tabs reordered: Announcements first */}
        <ul className="nav nav-tabs mb-3">
            {["announcements", "students", "quizzes", "questions", "materials", "settings"].map((tab) => (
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
        {activeTab === "quizzes" && (
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="fw-bold mb-3">Available Quizzes</h5>
            {quizzes.length === 0 ? (
              <div className="text-muted">No quizzes available.</div>
            ) : (
              <ul className="list-group">
                {quizzes.map((quiz) => {
                  const submission = quizSubmissions[quiz.id];
                  return (
                    <li key={quiz.id} className="list-group-item d-flex justify-content-between align-items-center">
                      <span>

                        {quiz.quizName}
                        {quiz.createdAtFormatted && (
                          <span className="text-muted ms-2" style={{ fontSize: '0.9em' }}>({quiz.createdAtFormatted})</span>
                        )}
                        {submission && (
                          <span className="badge bg-success ms-2">Score: {submission.score} / {quiz.questionsCount ?? quiz.questions?.length ?? '?'}</span>
                        )}
                      </span>
                      <button className="btn btn-primary btn-sm" onClick={() => navigate(`/take-quiz/${quiz.id}`)}>
                        {submission ? "Retake Quiz" : "Take Quiz"}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {activeTab === "announcements" && (
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="fw-bold mb-3">Course Announcements</h5>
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

        {activeTab === "questions" && (
          <ForumSection
            user={currentUser}
            classId={courseId}
          />
        )}

        {activeTab === "students" && (
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="fw-bold mb-3">Enrolled Students</h5>
            <StudentsList students={classData.enrolledUsers} />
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
                            <h6 className="card-title mb-0" title={material.filename}>
                              {material.filename.length > 20
                                ? material.filename.substring(0, 20) + '...'
                                : material.filename}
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
  );
};

export default StudentCourseView;
