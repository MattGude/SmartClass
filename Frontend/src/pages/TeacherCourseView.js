import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import ForumSection from "../components/ClassManagement/ForumSection";
import "../styles/ClassManagement.css";
import ConversationList from "../components/ConversationList";
import { BACKEND_WS } from "../config";
import { apiFetch } from "../utils/apiFetch";

const TeacherCourseView = () => {
    const { courseId } = useParams();
    const [activeTab, setActiveTab] = useState("announcements");
    const [classData, setClassData] = useState(null);
    const [subject, setSubject] = useState("");
    const [description, setDescription] = useState("");
    const [file, setFile] = useState(null);
    const [announcements, setAnnouncements] = useState([]);
    const [materials, setMaterials] = useState([]);
  
    useEffect(() => {
      const fetchClassData = async () => {
        try {
          const response = await apiFetch(`/api/course/info/${courseId}`);
          if (response.ok) {
            const data = await response.json();
            setClassData(data);
            console.log("Class Data:", data);
          }
        } catch (error) {
          console.error("Error fetching class data:", error);
        }
      };  
    //   const fetchAnnouncements = async () => {
    //     try {
    //       const res = await fetch(`${BACKEND_URL}/api/course/announcements/${courseId}`);
    //       if (res.ok) {
    //         const data = await res.json();
    //         setAnnouncements(data);
    //       }
    //     } catch (err) {
    //       console.error("Error fetching announcements:", err);
    //     }
    //   };
  
    //   const fetchMaterials = async () => {
    //     try {
    //       const res = await fetch(`${BACKEND_URL}/api/course/materials/${courseId}`);
    //       if (res.ok) {
    //         const data = await res.json();
    //         setMaterials(data);
    //       }
    //     } catch (err) {
    //       console.error("Error fetching materials:", err);
    //     }
    //   };
  
      fetchClassData();
    //   fetchAnnouncements();
    //   fetchMaterials();
    }, [courseId]);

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
  
    const handleAnnouncementSubmit = async () => {
      try {
        const response = await apiFetch(`/api/announcement`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseId, subject, description }),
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
  
    const handleFileUpload = async (e) => {
      e.preventDefault();
      if (!file) return alert("Please select a file first.");
      const formData = new FormData();
      formData.append("courseId", courseId);
      formData.append("file", file);
  
      try {
        const response = await apiFetch(`/api/course/upload`, {
          method: "POST",
          body: formData,
        });
  
        if (response.ok) {
          const uploaded = await response.json();
          setMaterials((prev) => [uploaded, ...prev]);
          setFile(null);
        } else {
          alert("Upload failed.");
        }
      } catch (error) {
        console.error("Upload error:", error);
      }
    };

     const currentUser = {
    fullName: localStorage.getItem("username") || "Unknown Student",
  };
  
    return (
      <div className="bg-light min-vh-100 pt-5">
        <div className="container py-5 mt-5">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="fw-bold text-primary">{classData?.courseName || "Class Name"}</h2>
              <p className="text-muted">Manage your course below</p>
            </div>
          
      <Link to={`/manage/${classData?.courseId}/live-chat/${classData?.courseId}`} className="btn btn-primary">Live-Chat</Link>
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
            {renderStudents(classData.enrolledUsers)}
          </div>
        )}

        {activeTab === "questions" && (
          <ForumSection
            user={currentUser}
            classId={courseId}
          />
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
                <input
                  type="file"
                  className="form-control mb-3"
                  onChange={(e) => setFile(e.target.files[0])}
                />
                <button type="submit" className="btn btn-success mb-4">
                  Upload File
                </button>
              </form>
  
              <h6 className="fw-bold">Uploaded Materials</h6>
              {materials.length === 0 ? (
                <p className="text-muted">No materials uploaded.</p>
              ) : (
                <ul className="list-group">
                  {materials.map((m) => (
                    <li key={m.id} className="list-group-item">
                      <a href={m.downloadUrl} target="_blank" rel="noopener noreferrer">
                        {m.filename}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
  
          {/* other tabs stay the same... */}
        </div>
      </div>
    );
  };
  
  export default TeacherCourseView;