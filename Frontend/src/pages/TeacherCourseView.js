import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import "../styles/ClassManagement.css";
import { BACKEND_URL } from "../config";

const TeacherCourseView = () => {
    const { courseId } = useParams();
    const [activeTab, setActiveTab] = useState("announcements");
    const [classData, setClassData] = useState(null);
    const [subject, setSubject] = useState("");
    const [description, setDescription] = useState("");
    const [file, setFile] = useState(null);
    const [fileError, setFileError] = useState("");
    const [uploadSuccess, setUploadSuccess] = useState(false);
    const [announcements, setAnnouncements] = useState([]);
    const [materials, setMaterials] = useState([]);
    const [isPresenting, setIsPresenting] = useState(false);
    const [presentingMaterial, setPresentingMaterial] = useState(null);
  
    useEffect(() => {
      const fetchClassData = async () => {
        try {
          const response = await fetch(`${BACKEND_URL}/api/course/info/${courseId}`);
          if (response.ok) {
            const data = await response.json();
            setClassData(data);
            console.log("Class data:", data);
          } else {
            console.error("Failed to fetch class data");
          }
        } catch (error) {
          console.error("Error fetching class data:", error);
        }
      };
  
      const fetchAnnouncements = async () => {
        try {
          const res = await fetch(`${BACKEND_URL}/api/course/announcements/${courseId}`);
          if (res.ok) {
            const data = await res.json();
            setAnnouncements(data);
          } else {
            console.error("Failed to fetch announcements");
          }
        } catch (err) {
          console.error("Error fetching announcements:", err);
        }
      };
  
      const fetchMaterials = async () => {
        try {
          const res = await fetch(`${BACKEND_URL}/api/course/materials/${courseId}`);
          if (res.ok) {
            const data = await res.json();
            setMaterials(data);
            console.log("Materials fetched:", data);
          } else {
            console.error("Failed to fetch materials");
          }
        } catch (err) {
          console.error("Error fetching materials:", err);
        }
      };
  
      fetchClassData();
      fetchAnnouncements();
      fetchMaterials();
    }, [courseId]);

    const renderStudents = (students) => {
      const studentList = students?.filter((user) => user.courseRole === "STUDENT") || [];
  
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
  
    const handleAnnouncementSubmit = async () => {
      if (!subject || !description) {
        alert("Please fill in both subject and description");
        return;
      }
  
      try {
        const response = await fetch(`${BACKEND_URL}/api/announcement`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseId, subject, description }),
        });
        if (response.ok) {
          setSubject("");
          setDescription("");
          const newAnn = await response.json();
          setAnnouncements((prev) => [newAnn, ...prev]);
          alert("Announcement posted successfully!");
        } else {
          alert("Failed to post announcement.");
        }
      } catch (error) {
        console.error("Error posting announcement:", error);
      }
    };
  
    const validateFile = (file) => {
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        return "Only PDF, JPEG, PNG, and Word documents are supported.";
      }
      
      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        return "File size must be less than 10MB.";
      }
      
      return "";
    };
  
    const handleFileChange = (e) => {
      const selectedFile = e.target.files[0];
      if (selectedFile) {
        const error = validateFile(selectedFile);
        setFileError(error);
        if (!error) {
          setFile(selectedFile);
        } else {
          setFile(null);
        }
      }
    };
  
    const handleFileUpload = async (e) => {
      e.preventDefault();
      if (!file) {
        setFileError("Please select a file first.");
        return;
      }
      
      if (fileError) {
        return;
      }
  
      const formData = new FormData();
      formData.append("courseId", courseId);
      formData.append("file", file);
  
      try {
        setUploadSuccess(false);
        const response = await fetch(`${BACKEND_URL}/api/course/upload`, {
          method: "POST",
          body: formData,
        });
  
        if (response.ok) {
          const uploaded = await response.json();
          setMaterials((prev) => [uploaded, ...prev]);
          setFile(null);
          setUploadSuccess(true);
          
          // Reset file input
          const fileInput = document.getElementById('material-file-input');
          if (fileInput) fileInput.value = "";
          
          setTimeout(() => {
            setUploadSuccess(false);
          }, 3000);
        } else {
          setFileError("Upload failed. Please try again.");
        }
      } catch (error) {
        console.error("Upload error:", error);
        setFileError("Upload error. Please check your connection and try again.");
      }
    };
  
    const startPresentation = (material) => {
      setPresentingMaterial(material);
      setIsPresenting(true);
      
      // You would typically broadcast this to students via WebSockets or similar
      // This is a placeholder for that functionality
      console.log(`Started presenting material: ${material.filename}`);
    };
  
    const stopPresentation = () => {
      setIsPresenting(false);
      setPresentingMaterial(null);
      
      // Placeholder for stopping broadcast
      console.log("Stopped presentation");
    };
  
    const isPdf = (filename) => {
      return filename.toLowerCase().endsWith('.pdf');
    };
  
    const isImage = (filename) => {
      const ext = filename.split('.').pop().toLowerCase();
      return ['jpg', 'jpeg', 'png', 'gif'].includes(ext);
    };
  
    const isDocument = (filename) => {
      const ext = filename.split('.').pop().toLowerCase();
      return ['doc', 'docx'].includes(ext);
    };
  
    const getFileIcon = (filename) => {
      if (isPdf(filename)) {
        return "📄";
      } else if (isImage(filename)) {
        return "🖼️";
      } else if (isDocument(filename)) {
        return "📝";
      } else {
        return "📎";
      }
    };
  
    if (!classData) {
      return (
        <div className="bg-light min-vh-100 pt-5 d-flex justify-content-center align-items-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      );
    }
  
    return (
      <div className="bg-light min-vh-100 pt-5">
        <Navbar />
        
        {/* Presentation Mode Overlay */}
        {isPresenting && presentingMaterial && (
          <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark d-flex flex-column align-items-center" style={{ zIndex: 1050 }}>
            <div className="bg-dark text-white p-3 w-100 d-flex justify-content-between align-items-center">
              <h5>Presenting: {presentingMaterial.filename}</h5>
              <button className="btn btn-danger" onClick={stopPresentation}>
                Stop Presenting
              </button>
            </div>
            
            <div className="flex-grow-1 d-flex align-items-center justify-content-center w-100">
              {isPdf(presentingMaterial.filename) ? (
                <embed 
                  src={presentingMaterial.downloadUrl} 
                  type="application/pdf"
                  width="80%" 
                  height="80%" 
                  className="shadow"
                />
              ) : isImage(presentingMaterial.filename) ? (
                <img 
                  src={presentingMaterial.downloadUrl} 
                  alt={presentingMaterial.filename}
                  className="img-fluid shadow" 
                  style={{ maxHeight: '80vh' }}
                />
              ) : (
                <div className="text-white text-center p-5">
                  <h4>{presentingMaterial.filename}</h4>
                  <p>This file type cannot be previewed directly.</p>
                  <a 
                    href={presentingMaterial.downloadUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="btn btn-primary mt-3"
                  >
                    Download to View
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
  
        <div className="container py-5 mt-5">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="fw-bold text-primary">{classData?.courseName || "Class Name"}</h2>
              <p className="text-muted">Manage your course below</p>
            </div>
            
            <div className="d-flex gap-2">
              <button 
                className="btn btn-outline-secondary"
                onClick={() => setActiveTab("students")}
              >
                Students
              </button>
              <button 
                className="btn btn-outline-secondary"
                onClick={() => setActiveTab("materials")}
              >
                Materials
              </button>
              <button
                className="btn btn-primary"
                data-bs-toggle="modal"
                data-bs-target="#createQuestionModal"
              >
                Create Question
              </button>
            </div>
          </div>
  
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
  
          {activeTab === "students" && (
          <div className="bg-white rounded shadow-sm p-4">
            <h5 className="fw-bold mb-3">Enrolled Students</h5>
            {classData?.enrolledUsers ? renderStudents(classData.enrolledUsers) : <p>Loading students...</p>}
          </div>
        )}
  
          {activeTab === "announcements" && (
            <div className="bg-white rounded shadow-sm p-4">
              <h5 className="fw-bold mb-3">Make an Announcement</h5>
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
  
              <h6 className="fw-bold">Existing Announcements</h6>
              {announcements.length === 0 ? (
                <p className="text-muted">There are no announcements.</p>
              ) : (
                announcements.map((a) => (
                  <div key={a.id} className="border-bottom py-2">
                    <strong>{a.subject}</strong>
                    <p className="mb-1">{a.description}</p>
                  </div>
                ))
              )}
            </div>
          )}
  
          {activeTab === "materials" && (
            <div className="bg-white rounded shadow-sm p-4">
              <h5 className="fw-bold mb-3">Upload Course Materials</h5>
              <form onSubmit={handleFileUpload}>
                <div className="mb-3">
                  <label htmlFor="material-file-input" className="form-label">Select File (PDF, Images, or Documents)</label>
                  <input
                    id="material-file-input"
                    type="file"
                    className={`form-control ${fileError ? 'is-invalid' : ''}`}
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  />
                  {fileError && <div className="invalid-feedback">{fileError}</div>}
                </div>
                <button type="submit" className="btn btn-success mb-4">
                  Upload File
                </button>
                {uploadSuccess && (
                  <div className="alert alert-success alert-dismissible fade show" role="alert">
                    File uploaded successfully!
                    <button type="button" className="btn-close" onClick={() => setUploadSuccess(false)}></button>
                  </div>
                )}
              </form>
  
              <h6 className="fw-bold mt-4">Uploaded Materials</h6>
              {materials.length === 0 ? (
                <p className="text-muted">No materials uploaded.</p>
              ) : (
                <div className="list-group">
                  {materials.map((m) => (
                    <div key={m.id} className="list-group-item list-group-item-action d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center">
                        <span className="fs-4 me-3">{getFileIcon(m.filename)}</span>
                        <div>
                          <a href={m.downloadUrl} target="_blank" rel="noopener noreferrer" className="text-decoration-none">
                            {m.filename}
                          </a>
                          <div className="text-muted small">Uploaded: {new Date(m.uploadDate || Date.now()).toLocaleString()}</div>
                        </div>
                      </div>
                      <div className="btn-group">
                        <button 
                          className="btn btn-sm btn-primary"
                          onClick={() => startPresentation(m)}
                        >
                          Present
                        </button>
                        <a 
                          href={m.downloadUrl} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="btn btn-sm btn-outline-secondary"
                        >
                          Download
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
  
          {activeTab === "questions" && (
            <div className="bg-white rounded shadow-sm p-4">
              <h5 className="fw-bold mb-3">Class Questions</h5>
              <p className="text-muted">Create and manage questions for your class.</p>
              {/* Question management UI would go here */}
              <p className="text-muted">This feature is under development.</p>
            </div>
          )}
  
          {activeTab === "settings" && (
            <div className="bg-white rounded shadow-sm p-4">
              <h5 className="fw-bold mb-3">Class Settings</h5>
              <div className="card mb-4">
                <div className="card-body">
                  <h6 className="card-title">Class Information</h6>
                  <p><strong>Class Code:</strong> {classData.courseCode}</p>
                  <p><strong>Class ID:</strong> {classData.courseId}</p>
                  <p className="text-muted small">Share the Class Code and ID with your students so they can join your class.</p>
                </div>
              </div>
              {/* Additional settings would go here */}
            </div>
          )}
        </div>
        <LoginModal />
      </div>
    );
  };
  
  export default TeacherCourseView;