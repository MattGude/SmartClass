import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import ForumSection from "../components/ClassManagement/ForumSection";
import "../styles/ClassManagement.css";
import ConversationList from "../components/ConversationList";
import { BACKEND_WS, BACKEND_URL } from "../config";
import { apiFetch } from "../utils/apiFetch";
import { getItem } from "../utils/localStorage";
import StudentsList from "./tabs/StudentsList";

 const username = getItem("username") || "Unknown Student";
  const realName = getItem("realName") || "Unknown Student";
  const userId = getItem("id");

const TeacherCourseView = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    
    // Initialize activeTab from localStorage or default to "announcements"
    const getInitialTab = () => {
      if (location.state?.activeTab) {
        return location.state.activeTab;
      }
      const savedTab = localStorage.getItem(`courseView_${courseId}_activeTab`);
      return savedTab || "announcements";
    };
    
    const [activeTab, setActiveTab] = useState(getInitialTab());
    const [classData, setClassData] = useState(null);
    const [subject, setSubject] = useState("");
    const [description, setDescription] = useState("");
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const [announcements, setAnnouncements] = useState([]);
    const [materials, setMaterials] = useState([]);
    const [quizzes, setQuizzes] = useState([]);
    const [quizAttempts, setQuizAttempts] = useState([]);
    const [selectedQuiz, setSelectedQuiz] = useState(null);
    const [quizToDelete, setQuizToDelete] = useState(null);
    const [sections, setSections] = useState([]);
    const [selectedSection, setSelectedSection] = useState(null);
    const [newSectionName, setNewSectionName] = useState("");
    const [newSectionDescription, setNewSectionDescription] = useState("");
    const [showAddSection, setShowAddSection] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [editingDescription, setEditingDescription] = useState(false);
    const [newDescription, setNewDescription] = useState("");
    const [editingSubject, setEditingSubject] = useState(false);
    const [newSubject, setNewSubject] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    // Handle activeTab and success message from navigation state
    useEffect(() => {
      if (location.state?.activeTab) {
        setActiveTab(location.state.activeTab);
        localStorage.setItem(`courseView_${courseId}_activeTab`, location.state.activeTab);
      }
      if (location.state?.successMessage) {
        setSuccessMessage(location.state.successMessage);
        setTimeout(() => setSuccessMessage(""), 5000);
        // Clear the state to prevent message from showing again on refresh
        window.history.replaceState({}, document.title);
      }
    }, [location.state, courseId]);
    
    // Save activeTab to localStorage whenever it changes
    useEffect(() => {
      localStorage.setItem(`courseView_${courseId}_activeTab`, activeTab);
    }, [activeTab, courseId]);

    useEffect(() => {
      const fetchCurrentUser = async () => {
        try {
          const response = await apiFetch(`/api/auth/me`);
          if (response.ok) {
            const data = await response.json();
            loginUser(data.email,"GLOBUS_SSO");
            setCurrentUser(data);
          }
        } catch (error) {
          console.error("Error fetching current user:", error);
        }
      };

      fetchCurrentUser();
    }, []);

    // Fetch functions
    const fetchClassData = async () => {
      try {
        const response = await apiFetch(`/api/course/info/${courseId}`);
        if (response.ok) {
          const data = await response.json();
          setClassData(data);
          setNewDescription(data.description || "");
          setNewSubject(data.subject || "");
        }
      } catch (error) {
        console.error("Error fetching class data:", error);
      }
    };
    
    const fetchAnnouncements = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/class/announcements/${courseId}`);
        if (res.ok) {
          const data = await res.json();
          setAnnouncements(data);
        }
      } catch (err) {
        console.error("Error fetching announcements:", err);
      }
    };

    // Initial data fetch
    useEffect(() => {

      const fetchQuizzes = async () => {
        try {
          const res = await fetch(`${BACKEND_URL}/api/quiz/course/${courseId}`);
          if (res.ok) {
            const data = await res.json();
            setQuizzes(data);
          }
        } catch (err) {
          console.error("Error fetching quizzes:", err);
        }
      };
  
    const fetchMaterials = async () => {
      try {
        const res = await apiFetch(`/api/class/materials/${courseId}`);
        if (res.ok) {
          const data = await res.json();
          setMaterials(Array.isArray(data) ? data : []);
        } else {
          setMaterials([]);
        }
      } catch (err) {
        console.error("Error fetching materials:", err);
        setMaterials([]);
      }
    };

    const fetchSections = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/class/sections/${courseId}`);
        if (res.ok) {
          const data = await res.json();
          setSections(Array.isArray(data) ? data : []);
        } else {
          setSections([]);
        }
      } catch (err) {
        console.error("Error fetching sections:", err);
        setSections([]);
      }
    };

      fetchClassData();
      fetchAnnouncements();
      fetchQuizzes();
      fetchMaterials();
      fetchSections();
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

  
    const handleUnenroll = async (courseId) => {
      const rawPass = prompt("Enter your account password to confirm course deletion:");
      
      if (!rawPass) {
        return alert("Password is required to delete the course.");
      }

      if (!window.confirm("Are you sure you want to delete this course? This action cannot be undone.")) {
        return;
      }

      try {
        const response = await apiFetch(`/api/course/${courseId}`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: userId,
            rawPass,
          }),
        });

        if (response.ok) {
          alert("Course deleted successfully.");
          setTimeout(() => {
            window.location.href = "/teacher-dashboard";
          }, 500);
        } else {
          const errorData = await response.text();
          alert("Failed to delete course: " + errorData);
        }
      } catch (error) {
        console.error("Error deleting course:", error);
        alert("An error occurred. Please try again later.");
      }
    };

    const handleUpdateSubject = async () => {
      if (!newSubject.trim()) {
        alert("Subject cannot be empty");
        return;
      }

      try {
        const response = await apiFetch(`/api/course/${courseId}/subject`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subject: newSubject }),
        });

        if (response.ok) {
          setClassData({ ...classData, subject: newSubject });
          setEditingSubject(false);
          alert("Course subject updated successfully!");
        } else {
          const errorData = await response.text();
          alert("Failed to update subject: " + errorData);
        }
      } catch (error) {
        console.error("Error updating subject:", error);
        alert("Error updating subject: " + error.message);
      }
    };

    const handleUpdateDescription = async () => {
      if (!newDescription.trim()) {
        alert("Description cannot be empty");
        return;
      }

      try {
        const response = await apiFetch(`/api/course/${courseId}/description`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ description: newDescription }),
        });

        if (response.ok) {
          setClassData({ ...classData, description: newDescription });
          setEditingDescription(false);
          alert("Course description updated successfully!");
        } else {
          const errorData = await response.text();
          alert("Failed to update description: " + errorData);
        }
      } catch (error) {
        console.error("Error updating description:", error);
        alert("Error updating description: " + error.message);
      }
    };
  
    const handleAnnouncementSubmit = async () => {
  if (!realName) {
    alert("User not loaded. Please wait and try again.");
    return;
  }

  try {
    const response = await apiFetch(`/api/class/announcements/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        courseId, 
        teacherId: userId, 
        realName: realName, 
        title: subject, 
        content: description 
      }),
    });
    if (response.ok) {
      setSubject("");
      setDescription("");
      const newAnn = await response.json();
      setAnnouncements((prev) => [newAnn, ...prev]);
    } else {
      alert("Failed to post announcement.");
    }
  } catch (error) {
    console.error("Error posting announcement:", error);
  }
};
  
    const handleDeleteAnnouncement = async (announcementId) => {
  if (!window.confirm('Are you sure you want to delete this announcement?')) {
    return;
  }

  try {
    const response = await apiFetch(`/api/class/announcements/delete/${announcementId}`, {
      method: "DELETE",
    });

    if (response.ok || response.status === 204) {
      setAnnouncements((prev) => prev.filter(a => a.id !== announcementId));
      alert("Announcement deleted successfully!");
    } else {
      alert("Failed to delete announcement.");
    }
  } catch (error) {
    console.error("Error deleting announcement:", error);
    alert("Failed to delete announcement. Please try again.");
  }
};

const handleEditAnnouncement = (announcement) => {
  setSubject(announcement.title || "");
  setDescription(announcement.content || "");
  window.scrollTo({ top: 0, behavior: 'smooth' });
  
  // Note: Since your backend doesn't have an update endpoint,
  // this will just populate the form. The user can then delete the old
  // announcement and post a new one, or you can add an update endpoint
  alert("Edit the announcement above and post it again. Don't forget to delete the old one!");
};

    const handleFileUpload = async (e) => {
      e.preventDefault();
      if (!file) return alert("Please select a file first.");

      setUploading(true);
      const formData = new FormData();
      formData.append("courseId", courseId);
      formData.append("file", file);
      if (selectedSection) {
        formData.append("sectionId", selectedSection);
      }

      try {
        const response = await apiFetch(`/api/class/upload`, {
          method: "POST",
          body: formData,
        });

        if (response.ok) {
          const uploaded = await response.json();
          setMaterials((prev) => [uploaded, ...prev]);
          setFile(null);
          document.getElementById('fileInput').value = '';
          alert("File uploaded successfully!");
        } else {
          const errorData = await response.json();
          alert(`Upload failed: ${errorData.error || 'Unknown error'}`);
        }
      } catch (error) {
        console.error("Upload error:", error);
        alert("Upload failed. Please try again.");
      } finally {
        setUploading(false);
      }
    };

    const handleDragOver = (e) => {
      e.preventDefault();
      setDragActive(true);
    };

    const handleDragLeave = (e) => {
      e.preventDefault();
      setDragActive(false);
    };

    const handleDrop = (e) => {
      e.preventDefault();
      setDragActive(false);
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        setFile(files[0]);
      }
    };

    const handleDeleteMaterial = async (materialId) => {
      if (!window.confirm('Are you sure you want to delete this material?')) {
        return;
      }

      try {
        const response = await fetch(`${BACKEND_URL}/api/class/material/${materialId}`, {
          method: "DELETE",
        });

        if (response.ok) {
          setMaterials((prev) => prev.filter(m => m.id !== materialId));
          alert("Material deleted successfully!");
        } else {
          const errorData = await response.json();
          alert(`Delete failed: ${errorData.error || 'Unknown error'}`);
        }
      } catch (error) {
        console.error("Delete error:", error);
        alert("Delete failed. Please try again.");
      }
    };

    const getFileIcon = (fileType) => {
      if (!fileType || typeof fileType !== 'string') return '📁';
      if (fileType.includes('image')) return '🖼️';
      if (fileType.includes('pdf')) return '📄';
      if (fileType.includes('video')) return '🎥';
      return '📁';
    };

    const formatFileSize = (bytes) => {
      if (!bytes || isNaN(bytes) || bytes <= 0) return 'Unknown size';
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
      return (bytes / 1048576).toFixed(1) + ' MB';
    };

    const handleCreateSection = async () => {
      if (!newSectionName.trim()) return alert("Please enter a section name.");

      try {
        const formData = new FormData();
        formData.append("name", newSectionName);
        formData.append("description", newSectionDescription);
        formData.append("courseId", courseId);
        formData.append("createdBy", "Teacher"); // You might want to get this from user context

        const response = await fetch(`${BACKEND_URL}/api/class/sections`, {
          method: "POST",
          body: formData,
        });

        if (response.ok) {
          const newSection = await response.json();
          setSections((prev) => [...prev, newSection]);
          setNewSectionName("");
          setNewSectionDescription("");
          setShowAddSection(false);
          alert("Section created successfully!");
        } else {
          const errorData = await response.json();
          alert(`Failed to create section: ${errorData.error || 'Unknown error'}`);
        }
      } catch (error) {
        console.error("Section creation error:", error);
        alert("Failed to create section. Please try again.");
      }
    };

    const handleDeleteSection = async (sectionId) => {
      if (!window.confirm('Are you sure you want to delete this section? All materials in this section will become uncategorized.')) {
        return;
      }

      try {
        const response = await fetch(`${BACKEND_URL}/api/class/sections/${sectionId}`, {
          method: "DELETE",
        });

        if (response.ok) {
          setSections((prev) => prev.filter(s => s.id !== sectionId));
          if (selectedSection === sectionId) {
            setSelectedSection(null);
          }
          fetchMaterials(); // Refresh materials to show updated section assignments
          alert("Section deleted successfully!");
        } else {
          const errorData = await response.json();
          alert(`Failed to delete section: ${errorData.error || 'Unknown error'}`);
        }
      } catch (error) {
        console.error("Section deletion error:", error);
        alert("Failed to delete section. Please try again.");
      }
    };

    const getMaterialsBySection = (sectionId) => {
      if (!materials || !Array.isArray(materials)) {
        return [];
      }
      if (sectionId === null) {
        // Return materials without a section
        return materials.filter(m => !m.sectionId);
      }
      return materials.filter(m => m.sectionId === sectionId);
    };

    const getSectionName = (sectionId) => {
      if (!sections || !Array.isArray(sections)) {
        return 'Uncategorized';
      }
      const section = sections.find(s => s.id === sectionId);
      return section ? section.name : 'Uncategorized';
    };

    const handlePublishQuiz = async (quizId) => {
      try {
        const response = await apiFetch(`/api/quiz/${quizId}/publish`, {
          method: "PUT"
        });

        if (response.ok) {
          // Refresh quizzes to show updated status
          const quizResponse = await apiFetch(`/api/quiz/course/${courseId}`);
          if (quizResponse.ok) {
            const updatedQuizzes = await quizResponse.json();
            setQuizzes(updatedQuizzes);
          }
          setSuccessMessage("Quiz Published Successfully!");
          setTimeout(() => setSuccessMessage(""), 5000);
        } else {
          setErrorMessage("Failed to publish quiz.");
          setTimeout(() => setErrorMessage(""), 5000);
        }
      } catch (error) {
        console.error("Error publishing quiz:", error);
        alert("Failed to publish quiz. Please try again.");
      }
    };

    const handleUnpublishQuiz = async (quizId) => {
      try {
        const response = await apiFetch(`/api/quiz/${quizId}/unpublish`, {
          method: "PUT"
        });

        if (response.ok) {
          // Refresh quizzes to show updated status
          const quizResponse = await apiFetch(`/api/quiz/course/${courseId}`);
          if (quizResponse.ok) {
            const updatedQuizzes = await quizResponse.json();
            setQuizzes(updatedQuizzes);
          }
          setSuccessMessage("Quiz Unpublished Successfully!");
          setTimeout(() => setSuccessMessage(""), 5000);
        } else {
          setErrorMessage("Failed to unpublish quiz.");
          setTimeout(() => setErrorMessage(""), 5000);
        }
      } catch (error) {
        console.error("Error unpublishing quiz:", error);
        alert("Failed to unpublish quiz. Please try again.");
      }
    };

    const handleViewQuizResults = async (quizId) => {
      try {
        const response = await apiFetch(`/api/quiz/${quizId}/attempts`);
        if (response.ok) {
          const attempts = await response.json();
          setQuizAttempts(attempts);
          setSelectedQuiz(quizId);
        } else {
          alert("Failed to load quiz results.");
        }
      } catch (error) {
        console.error("Error loading quiz results:", error);
        alert("Failed to load quiz results. Please try again.");
      }
    };

    const handleDeleteQuiz = async () => {
      if (!quizToDelete) return;

      try {
        const response = await apiFetch(`/api/quiz/${quizToDelete.id}`, {
          method: "DELETE"
        });

        if (response.ok) {
          // Refresh quizzes list
          const quizResponse = await apiFetch(`/api/quiz/course/${courseId}`);
          if (quizResponse.ok) {
            const updatedQuizzes = await quizResponse.json();
            setQuizzes(updatedQuizzes);
          }
          setQuizToDelete(null);
          setSuccessMessage("Quiz deleted successfully!");
          setTimeout(() => setSuccessMessage(""), 5000);
        } else {
          setErrorMessage("Failed to delete quiz.");
          setTimeout(() => setErrorMessage(""), 5000);
        }
      } catch (error) {
        console.error("Error deleting quiz:", error);
        setErrorMessage("Failed to delete quiz. Please try again.");
        setTimeout(() => setErrorMessage(""), 5000);
      }
    };

    return (
      <>
        <Navbar />
        <div className="bg-light2 min-vh-100 pt-5">
        <div className="container py-5 mt-5">
          {successMessage && (
            <div className="alert alert-success alert-dismissible fade show" role="alert">
              <i className="bi bi-check-circle-fill me-2"></i>
              {successMessage}
              <button type="button" className="btn-close" onClick={() => setSuccessMessage("")} aria-label="Close"></button>
            </div>
          )}
          {errorMessage && (
            <div className="alert alert-danger alert-dismissible fade show" role="alert">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {errorMessage}
              <button type="button" className="btn-close" onClick={() => setErrorMessage("")} aria-label="Close"></button>
            </div>
          )}
          <div className="d-flex justify-content-between align-items-center mb-42">
            <h2 className="fw-bold2 text-primary2 mb-0">
              {classData?.courseName || "Class Name"}
              {classData?.courseCode && (
                <span className="ms-3 text-secondary" style={{ fontSize: '2rem', fontWeight: 700, verticalAlign: 'middle' }}>
                  Join Code: <span style={{ fontFamily: 'monospace', fontSize: '0.95em' }}>{classData.courseCode}</span>
                </span>
              )}
            </h2>
        </div>

          <ul className="nav nav-tabs mb-3">
            {["announcements", "discussion", "quizzes", "students", "materials", "settings"].map((tab) => (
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

          {activeTab === "students" && (
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="fw-bold2 mb-3">Enrolled Students</h5>
            <StudentsList students={classData?.enrolledUsers || []} />
          </div>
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
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold2 mb-3">Course Quizzes</h5>
              <Link
                to={`/QuizCreation?courseId=${courseId}`}
                className="btn btn-primary"
              >
                <i className="bi bi-plus"></i> Create Quiz
              </Link>
            </div>

            {quizzes.length === 0 ? (
              <p className="text-muted">No quizzes created yet. Click "Create Quiz" to add your first quiz.</p>
            ) : (
              <div className="row">
                {quizzes.map((quiz) => (
                  <div key={quiz.id} className="col-md-6 mb-3">
                    <div className="card h-100">
                      <div className="card-body">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h6 className="card-title fw-bold2 mb-0">{quiz.quizName}</h6>
                          <div className="dropdown">
                            <button
                              className="btn btn-link text-dark p-0 text-decoration-none"
                              type="button"
                              id={`quizMenu${quiz.id}`}
                              data-bs-toggle="dropdown"
                              aria-expanded="false"
                              style={{ fontSize: '1.5rem', lineHeight: '0.8', letterSpacing: '-0.1em' }}
                            >
                              ⋮
                            </button>
                            <ul className="dropdown-menu dropdown-menu-end" aria-labelledby={`quizMenu${quiz.id}`}>
                              <li>
                                <button
                                  className="dropdown-item"
                                  onClick={() => navigate(`/quiz/edit/${quiz.id}?courseId=${courseId}`)}
                                >
                                  <i className="bi bi-pencil me-2"></i> Edit Quiz
                                </button>
                              </li>
                              <li><hr className="dropdown-divider" /></li>
                              <li>
                                <button
                                  className="dropdown-item text-danger"
                                  onClick={() => setQuizToDelete(quiz)}
                                  data-bs-toggle="modal"
                                  data-bs-target="#deleteQuizModal"
                                >
                                  <i className="bi bi-trash me-2"></i> Delete Quiz
                                </button>
                              </li>
                            </ul>
                          </div>
                        </div>
                        <p className="card-text text-muted">
                          {Array.isArray(quiz.questions) && quiz.questions.length > 0
                            ? `${quiz.questions.length} question${quiz.questions.length !== 1 ? 's' : ''}`
                            : (typeof quiz.questionsCount === 'number' && quiz.questionsCount > 0)
                              ? `${quiz.questionsCount} question${quiz.questionsCount !== 1 ? 's' : ''}`
                              : (typeof quiz.numQuestions === 'number' && quiz.numQuestions > 0)
                                ? `${quiz.numQuestions} question${quiz.numQuestions !== 1 ? 's' : ''}`
                                : '0 questions'}
                        </p>
                        <div className="mb-2">
                          <span className={`badge ${quiz.published ? 'bg-success' : 'bg-secondary'}`}>
                            {quiz.published ? 'Published' : 'Draft'}
                          </span>
                          {quiz.publishedAt && (
                            <small className="text-muted ms-2">
                              Published: {new Date(quiz.publishedAt).toLocaleDateString()}
                            </small>
                          )}
                        </div>
                        <div className="d-flex gap-2 flex-wrap">
                          {quiz.published ? (
                            <button
                              className="btn btn-outline-warning btn-sm"
                              onClick={() => handleUnpublishQuiz(quiz.id)}
                            >
                              <i className="bi bi-eye-slash"></i> Unpublish
                            </button>
                          ) : (
                            <button
                              className="btn btn-outline-success btn-sm"
                              onClick={() => handlePublishQuiz(quiz.id)}
                            >
                              <i className="bi bi-eye"></i> Publish
                            </button>
                          )}
                          <button
                            className="btn btn-outline-info btn-sm"
                            onClick={() => navigate(`/quiz/view/${quiz.id}?courseId=${courseId}`)}
                          >
                            <i className="bi bi-eye-fill"></i> View Quiz
                          </button>
                          <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => handleViewQuizResults(quiz.id)}
                          >
                            <i className="bi bi-bar-chart"></i> View Results
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quiz Results Section */}
            {selectedQuiz && (
              <div className="mt-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold2 mb-3">Quiz Results</h5>
                  <div className="d-flex gap-2">
                    <a
                      href={`${BACKEND_URL}/api/quiz/${selectedQuiz}/participation/download`}
                      className="btn btn-success btn-sm"
                      download
                    >
                      <i className="bi bi-download"></i> Download Participation
                    </a>
                    <button
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() => {
                        setSelectedQuiz(null);
                        setQuizAttempts([]);
                      }}
                    >
                      <i className="bi bi-x"></i> Close
                    </button>
                  </div>
                </div>

                {quizAttempts.length === 0 ? (
                  <p className="text-muted">No students have taken this quiz yet.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-striped">
                      <thead>
                        <tr>
                          <th>Student Name</th>
                          <th>Score</th>
                          <th>Percentage</th>
                          <th>Completed At</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {quizAttempts.map((attempt) => {
                          const percentage = attempt.totalQuestions > 0 ?
                            ((attempt.score / attempt.totalQuestions) * 100).toFixed(1) : 0;
                          return (
                            <tr key={attempt.id}>
                              <td>{attempt.studentName}</td>
                              <td>{attempt.score}/{attempt.totalQuestions}</td>
                              <td>
                                <span className={`badge ${
                                  percentage >= 80 ? 'bg-success' :
                                  percentage >= 60 ? 'bg-warning' : 'bg-danger'
                                }`}>
                                  {percentage}%
                                </span>
                              </td>
                              <td>
                                {attempt.completedAt ?
                                  new Date(attempt.completedAt).toLocaleString() :
                                  'Not completed'
                                }
                              </td>
                              <td>
                                {attempt.completedAt && (
                                  <button
                                    className="btn btn-outline-primary btn-sm"
                                    onClick={() => navigate(`/quiz/results/${attempt.id}`)}
                                  >
                                    <i className="bi bi-eye"></i> View Details
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

          {activeTab === "announcements" && (
  <div className="bg-white rounded shadow-sm p-4">
    <h5 className="fw-bold2 mb-3">Make an Announcement</h5>
    <input
      type="text"
      className="form-control mb-2"
      placeholder="Subject"
      value={subject}
      onChange={(e) => setSubject(e.target.value)}
    />
    <textarea
      className="form-control mb-3"
      rows="4"
      placeholder="Description"
      value={description}
      onChange={(e) => setDescription(e.target.value)}
    ></textarea>
    <button className="btn btn-primary mb-4" onClick={handleAnnouncementSubmit}>
      Post Announcement
    </button>

    <h6 className="fw-bold2">Existing Announcements</h6>
    {announcements.length === 0 ? (
      <p className="text-muted">There are no announcements.</p>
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
            <div className="d-flex flex-column align-items-end ms-3">
              <div className="text-muted small mb-3">
  <i className="bi bi-person-circle"></i> {a.realName || `Teacher ${a.teacherId}`}
</div>
              <div className="d-flex gap-2">
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => handleEditAnnouncement(a)}
                  title="Edit announcement"
                >
                  ✏️ Edit
                </button>
                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => handleDeleteAnnouncement(a.id)}
                  title="Delete announcement"
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      ))
    )}
  </div>
)}

          {activeTab === "materials" && (
            <div className="bg-white rounded shadow-sm p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold2 mb-3">Course Materials</h5>
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => setShowAddSection(!showAddSection)}
                >
                  <i className="bi bi-plus"></i> Add Section
                </button>
              </div>

              {/* Add Section Form */}
              {showAddSection && (
                <div className="border p-3 mb-4 rounded">
                  <h6>Create New Section</h6>
                  <div className="mb-2">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Section Name"
                      value={newSectionName}
                      onChange={(e) => setNewSectionName(e.target.value)}
                    />
                  </div>
                  <div className="mb-3">
                    <textarea
                      className="form-control"
                      rows="2"
                      placeholder="Section Description (optional)"
                      value={newSectionDescription}
                      onChange={(e) => setNewSectionDescription(e.target.value)}
                    />
                  </div>
                  <div className="d-flex gap-2">
                    <button className="btn btn-primary btn-sm" onClick={handleCreateSection}>
                      Create Section
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => setShowAddSection(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <p className="text-muted mb-3">
                Supported formats: PNG images, PDF documents, MP4/AVI/MOV/WMV/FLV/WEBM videos
                <br />Maximum size: 50MB for images/PDFs, 200MB for videos
              </p>

              {/* Section Selection for Upload */}
              <div className="mb-3">
                <label className="form-label">Upload to Section:</label>
                <select
                  className="form-select"
                  value={selectedSection || ''}
                  onChange={(e) => setSelectedSection(e.target.value || null)}
                >
                  <option value="">Uncategorized</option>
                  {sections && sections.length > 0 && sections.map((section) => (
                    <option key={section.id} value={section.id}>
                      {section.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Drag and Drop Upload Area */}
              <div
                className={`border-2 border-dashed p-4 mb-4 text-center ${
                  dragActive ? 'border-primary bg-light' : 'border-secondary'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                style={{ minHeight: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <div>
                  <div className="mb-2">
                    <i className="bi bi-cloud-upload" style={{ fontSize: '2rem', color: '#6c757d' }}></i>
                  </div>
                  <p className="mb-2">
                    {dragActive ? 'Drop your file here' : 'Drag & drop files here, or click to select'}
                  </p>
                  <form onSubmit={handleFileUpload}>
                    <input
                      id="fileInput"
                      type="file"
                      className="form-control mb-3"
                      accept=".png,.pdf,.mp4,.avi,.mov,.wmv,.flv,.webm"
                      onChange={(e) => setFile(e.target.files[0])}
                    />
                    {file && (
                      <div className="alert alert-info">
                        <div>Selected: {file.name} ({formatFileSize(file.size)})</div>
                        {selectedSection && (
                          <div>Will be uploaded to: {getSectionName(parseInt(selectedSection))}</div>
                        )}
                      </div>
                    )}
                    <button
                      type="submit"
                      className="btn btn-success"
                      disabled={!file || uploading}
                    >
                      {uploading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Uploading...
                        </>
                      ) : (
                        'Upload File'
                      )}
                    </button>
                  </form>
                </div>
              </div>

              {/* Materials organized by sections */}
              <h6 className="fw-bold2 mt-4 mb-3">Uploaded Materials</h6>

              {/* Uncategorized Materials */}
              {getMaterialsBySection(null).length > 0 && (
                <div className="mb-4">
                  <h6 className="text-muted">📁 Uncategorized</h6>
                  <div className="row">
                    {getMaterialsBySection(null).map((material) => (
                      <div key={material.id} className="col-md-6 col-lg-4 mb-3">
                        <div className="card h-100">
                          <div className="card-body">
                            <div className="d-flex align-items-center mb-2">
                              <span style={{ fontSize: '1.5rem' }} className="me-2">
                                {getFileIcon(material.fileType)}
                              </span>
                              <h6 className="card-title mb-0" title={material.filename || material.fileName}>
                                {(material.filename || material.fileName || 'Unknown').length > 20
                                  ? (material.filename || material.fileName || 'Unknown').substring(0, 20) + '...'
                                  : (material.filename || material.fileName || 'Unknown')}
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
                              <button
                                onClick={() => handleDeleteMaterial(material.id)}
                                className="btn btn-outline-danger btn-sm"
                                title="Delete file"
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Materials by Section */}
              {sections && sections.length > 0 && sections.map((section) => {
                const sectionMaterials = getMaterialsBySection(section.id);
                if (sectionMaterials.length === 0) return null;

                return (
                  <div key={section.id} className="mb-4">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h6 className="text-primary2 mb-0">📚 {section.name}</h6>
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleDeleteSection(section.id)}
                        title="Delete section"
                      >
                          Delete
                      </button>
                    </div>
                    {section.description && (
                      <p className="text-muted small mb-2">{section.description}</p>
                    )}
                    <div className="row">
                      {sectionMaterials.map((material) => (
                        <div key={material.id} className="col-md-6 col-lg-4 mb-3">
                          <div className="card h-100">
                            <div className="card-body">
                              <div className="d-flex align-items-center mb-2">
                                <span style={{ fontSize: '1.5rem' }} className="me-2">
                                  {getFileIcon(material.fileType)}
                                </span>
                                <h6 className="card-title mb-0" title={material.filename || material.fileName}>
                                  {(material.filename || material.fileName || 'Unknown').length > 20
                                    ? (material.filename || material.fileName || 'Unknown').substring(0, 20) + '...'
                                    : (material.filename || material.fileName || 'Unknown')}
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
                                <button
                                  onClick={() => handleDeleteMaterial(material.id)}
                                  className="btn btn-outline-danger btn-sm"
                                  title="Delete file"
                                >
                                  🗑️ Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}



              {/* Empty sections */}
              {sections && sections.length > 0 && sections.filter(section => getMaterialsBySection(section.id).length === 0).map((section) => (
                <div key={section.id} className="mb-3 p-3 border rounded bg-light">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="text-muted mb-1">📚 {section.name}</h6>
                      {section.description && (
                        <p className="text-muted small mb-0">{section.description}</p>
                      )}
                      <p className="text-muted small mb-0">No materials uploaded yet</p>
                    </div>
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleDeleteSection(section.id)}
                      title="Delete section"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}

              {materials.length === 0 && sections.length === 0 && (
                <div className="text-center p-4">
                  <i className="bi bi-folder-x" style={{ fontSize: '3rem', color: '#6c757d' }}></i>
                  <p className="text-muted mt-2">No materials uploaded yet. Create sections to organize your materials!</p>
                </div>
              )}
            </div>
          )}

          {activeTab === "settings" && (
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="fw-bold2 mb-3">Course Settings</h5>

            {/* Subject Section */}
            <div className="mb-4 p-3 border rounded">
              <h6 className="fw-bold2 mb-1">Course Subject</h6>
              {!editingSubject ? (
                <div>
                  <p className="text-muted mb-3"><strong>Currently: </strong>{classData?.subject || "Not set"}</p>
                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => setEditingSubject(true)}
                  >
                    Edit Subject
                  </button>
                </div>
              ) : (
                <div>
                  <input
                    type="text"
                    className="form-control mb-2"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    placeholder="Enter course subject"
                  />
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={handleUpdateSubject}
                    >
                      Save Subject
                    </button>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingSubject(false);
                        setNewSubject(classData?.subject || "");
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Description Section */}
            <div className="mb-4 p-3 border rounded">
              <h6 className="fw-bold2 mb-1">Course Description</h6>
              {!editingDescription ? (
                <div>
                  <p className="text-muted mb-3"><strong>Currently:</strong> {classData?.description || "Not set"}</p>
                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => setEditingDescription(true)}
                  >
                    Edit Description
                  </button>
                </div>
              ) : (
                <div>
                  <textarea
                    className="form-control mb-2"
                    rows="4"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Enter course description"
                  />
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={handleUpdateDescription}
                    >
                      Save Description
                    </button>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingDescription(false);
                        setNewDescription(classData?.description || "");
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Delete Course Section */}
            <div className="p-3 border rounded border-danger">
              <h6 className="fw-bold2 mb-1 text-danger">Danger Zone</h6>
              <p className="text-muted mb-3">Delete this course permanently. This action cannot be undone.</p>
              <button
                className="btn btn-outline-danger"
                onClick={() => handleUnenroll(classData.courseId)}
                style={{ flexShrink: 0 }}
              >
                🗑️ Delete Course
              </button>
            </div>
          </div>
        )}
        </div>

        {/* Delete Quiz Confirmation Modal */}
        <div className="modal fade" id="deleteQuizModal" tabIndex="-1" aria-labelledby="deleteQuizModalLabel" aria-hidden="true">
          <div className="modal-dialog modal-dialog-centered modal-md">
            <div className="modal-content delete-quiz-modal shadow-lg">
              <div className="modal-header delete-modal-header">
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-trash3-fill fs-4"></i>
                  <h5 className="modal-title fw-bold mb-0">
                    Delete Quiz
                  </h5>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  data-bs-dismiss="modal"
                  aria-label="Close">✕</button>
              </div>

              <div className="modal-body delete-modal-body">
                <p>Are you sure you want to permanently delete:</p>
                {quizToDelete && (
                    <div className="delete-quiz-summary mb-3">
                      <stong>{quizToDelete.quizName}</stong>
                      <span className="small text-muted">
                        {quizToDelete.questionsCount || quizToDelete.questions?.length || 0} Questions
                      </span>
                      {quizToDelete.published && (
                         <span className="badge bg-warning-subtle text-warning-emphasis mt-2">
                           <i className="bi bi-exclamation-triangle me-1"></i>
                           Currently Published
                         </span>
                      )}
                    </div>
                )}
                <div className="delete-warning-box">
                  <i className="bi bi-exclamation-octagon-fill me-2"></i>
                  <span>
                    This action <strong>cannot be undone</strong>. All quiz data and student results will be deleted.
                  </span>
                </div>
              </div>
              <div className="modal-footer delete-modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  data-bs-dismiss="modal"
                  onClick={() => setQuizToDelete(null)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-outline-danger"
                  data-bs-dismiss="modal"
                  onClick={handleDeleteQuiz}
                  >
                  <i className="bi bi-trash-fill me-1"></i>
                  Delete Quiz
                </button>
              </div>

            </div>
          </div>
        </div>
      </div>
      </>
    );
  };

  export default TeacherCourseView;
