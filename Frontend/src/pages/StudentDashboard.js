// import React, { useState, useEffect } from "react";
// import { Link } from "react-router-dom";
// import Navbar from "../components/Navbar";
// import "../styles/Dashboard.css";
// import ConversationList from "../components/ConversationList";
// import { useNavigate } from "react-router-dom";
// import { apiFetch } from "../utils/apiFetch";
// import { getSessionUser } from "../utils/getSessionUser";

// const StudentDashboard = () => {
//   const [classCode, setClassCode] = useState("");
//   const [courseId, setCourseId] = useState("");
//   const [enrolledClasses, setEnrolledClasses] = useState([]);
//   const [username, setUsername] = useState("");
//   const [userId, setUserId] = useState("");
//   const [selectedConversation, setSelectedConversation] = useState(null);
//   const [conversations, setConversations] = useState([]);
//   const navigate = useNavigate();

//   useEffect(() => {
//     const initUser = async () => {
//       // Step 1: Check if user just returned from Globus redirect
//       const urlParams = new URLSearchParams(window.location.search);
//       const email = urlParams.get("email");
//       const name = urlParams.get("name");
//       const id = urlParams.get("id");

//       if (email && name && id) {
//         console.log("Detected Globus redirect. Saving user:", name);
//         localStorage.setItem("user", JSON.stringify({ email, username: name, id }));
//         localStorage.setItem("username", name);
//         localStorage.setItem("id", id);
//         setUsername(name);
//         setUserId(id);

//         // Remove query params from the URL
//         const cleanUrl = window.location.origin + window.location.pathname;
//         window.history.replaceState({}, document.title, cleanUrl);
//         return; // skip session check on first redirect load
//       }

//       // Step 2: Try restoring user session via /api/auth/me
//       try {
//         console.log("Verifying existing session with /api/auth/me...");
//         const res = await apiFetch("/api/auth/me");
//         if (res.ok) {
//           const user = await res.json();
//           console.log("Verified session user:", user);
//           setUsername(user.username);
//           setUserId(user.id);
//           localStorage.setItem("username", user.username);
//           localStorage.setItem("id", user.id);
//           localStorage.setItem("email", user.email);
//           localStorage.setItem("baseRole", user.baseRole);
//           localStorage.setItem("realName", user.realName);

//           fetchEnrollments(user.id);
//           return;
//         } else {
//           console.warn("⚠Session not verified (401). Trying fallback...");
//         }
//       } catch (err) {
//         console.warn("Session verification failed:", err);
//       }

//       // Step 3: Fallback to localStorage if session not found
//       const savedUsername = localStorage.getItem("username");
//       const savedClasses = localStorage.getItem("classes");
//       const savedUserId = localStorage.getItem("id");

//       if (savedUsername) setUsername(savedUsername);
//       if (savedClasses) setEnrolledClasses(JSON.parse(savedClasses));
//       if (savedUserId) {
//         setUserId(savedUserId);
//         fetchEnrollments(savedUserId);
//       }
//     };

//     initUser();
//   }, []);

//   // Function to fetch enrolled courses
//   const fetchEnrollments = async (userId) => {
//     try {
//       const response = await apiFetch(`/api/course/enrollments/${userId}`);
//       if (response.ok) {
//         const data = await response.json();
//         console.log("Fetched enrolled classes:", data);
//         setEnrolledClasses(data);
//       } else {
//         console.error("Failed to fetch enrollments.");
//       }
//     } catch (error) {
//       console.error("Error fetching enrollments:", error);
//     }
//   };

//   const joinClass = async (event) => {
//     event.preventDefault();
//     if (classCode.trim() === "" || courseId.trim() === "") return;

//     const userId = parseInt(localStorage.getItem("id"));
//     const role = "STUDENT";
//     const courseCode = classCode.trim();
//     const courseIdValue = parseInt(courseId.trim());

//     const payload = {
//       userId: parseInt(userId),
//       courseCode: courseCode,
//       courseId: parseInt(courseIdValue),
//       role: role,
//     };

//     try {
//       console.log("Joining class with payload:", payload);
//       const response = await apiFetch(`/api/course/assign`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });

//       if (response.ok) {
//         const data = await response.json();
//         console.log("Joined class:", data);
//         setEnrolledClasses([...enrolledClasses, { courseId: courseIdValue, courseCode }]);
//         localStorage.setItem(
//           "classes",
//           JSON.stringify([...enrolledClasses, { courseId: courseIdValue, courseCode }])
//         );
//         setClassCode("");
//         setCourseId("");
//         alert("Successfully joined the class!");
//         window.location.reload();
//       } else {
//         console.error("Failed to join class.");
//       }
//     } catch (error) {
//       console.error("Error joining class:", error);
//       window.location.reload();
//     }
//   };

//   return (
//     <div className="dashboard-container">
//       {/* Navbar */}
//       <nav className="navbar navbar-expand-lg navbar-light bg-light fixed-top">
//         <Link className="navbar-brand" to="/">
//           SmartClass
//         </Link>
//         <ul className="navbar-nav ms-auto">
//           <li className="nav-item">
//             <span className="navbar-text me-3">
//               {username ? `${username}'s` : "Student"} Dashboard
//             </span>
//           </li>
//         </ul>
//       </nav>

//       <Navbar />

//       <div className="dashboard-container">
//         <div className="container">
//           <div className="dashboard-header">
//             <h2>{username ? `${username}'s` : "Student"} Dashboard</h2>
//             <button
//               className="join-class-btn"
//               data-bs-toggle="modal"
//               data-bs-target="#joinClassModal"
//             >
//               Join a Class
//             </button>
//           </div>

//           {/* Enrolled Classes */}
//           <div className="class-list">
//             {enrolledClasses.length > 0 ? (
//               enrolledClasses.map((classItem, index) => (
//                 <div key={index} className="class-card">
//                   <h5>{classItem.courseName}</h5>
//                   <p>Class Id: {classItem.courseId}</p>
//                   <Link
//                     to={`/class/${classItem.courseId}`}
//                     className="view-class-btn"
//                   >
//                     View Class
//                   </Link>
//                 </div>
//               ))
//             ) : (
//               <p>No enrolled classes.</p>
//             )}
//           </div>
//         </div>

//         {/* Join Class Modal */}
//         <div className="modal fade" id="joinClassModal">
//           <div className="modal-dialog">
//             <div className="modal-content">
//               <div className="modal-header">
//                 <h5 className="modal-title">Join a Class</h5>
//                 <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
//               </div>
//               <div className="modal-body">
//                 <form onSubmit={joinClass}>
//                   <div className="form-group">
//                     <label>Course ID</label>
//                     <input
//                       type="text"
//                       className="form-control"
//                       value={courseId}
//                       onChange={(e) => setCourseId(e.target.value)}
//                       required
//                     />
//                   </div>
//                   <div className="form-group">
//                     <label>Class Code</label>
//                     <input
//                       type="text"
//                       className="form-control"
//                       value={classCode}
//                       onChange={(e) => setClassCode(e.target.value)}
//                       required
//                     />
//                   </div>
//                   <button type="submit" className="btn btn-primary mt-3">
//                     Join Class
//                   </button>
//                 </form>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Live Chat Section */}
//         <div id="lectures">
//           <h1>Live Chat</h1>

//           {!selectedConversation ? (
//             <ConversationList
//               userId={userId}
//               onSelect={(conv) => {
//                 console.log("Joining conversation:", conv);
//                 navigate(`/live-class/${conv.id}`);
//               }}
//             />
//           ) : (
//             <div>
//               <h2>Chatroom: {selectedConversation.title}</h2>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default StudentDashboard;

import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";
import ConversationList from "../components/ConversationList";
import { apiFetch } from "../utils/apiFetch";

const StudentDashboard = () => {
  const [classCode, setClassCode] = useState("");
  const [courseId, setCourseId] = useState("");
  const [enrolledClasses, setEnrolledClasses] = useState([]);
  const [username, setUsername] = useState("");
  const [userId, setUserId] = useState("");
  const [selectedConversation, setSelectedConversation] = useState(null);
  const navigate = useNavigate();

  // Load user and enrolled classes (same logic as teacher)
  useEffect(() => {
    const savedUsername = localStorage.getItem("username");
    const savedUserId = parseInt(localStorage.getItem("id"));

    if (savedUsername) setUsername(savedUsername);
    if (savedUserId) setUserId(savedUserId);

    if (savedUserId) {
      apiFetch(`/api/course/enrollments/${savedUserId}`)
        .then((res) => {
          if (!res.ok) throw new Error("Failed to fetch enrolled classes");
          return res.json();
        })
        .then((data) => {
          console.log("Fetched enrolled classes:", data);
          setEnrolledClasses(data);
          localStorage.setItem("classes", JSON.stringify(data));
        })
        .catch((err) => console.error("Error fetching enrolled classes:", err));
    }
  }, []);

  // Join class handler (unchanged)
  const joinClass = async (event) => {
    event.preventDefault();
    if (classCode.trim() === "" || courseId.trim() === "") return;

    const userId = parseInt(localStorage.getItem("id"));
    const payload = {
      userId,
      courseCode: classCode.trim(),
      courseId: parseInt(courseId.trim()),
      role: "STUDENT",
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
        setEnrolledClasses([...enrolledClasses, data]);
        localStorage.setItem(
          "classes",
          JSON.stringify([...enrolledClasses, data])
        );
        setClassCode("");
        setCourseId("");
        alert("Successfully joined the class!");
        window.location.reload();
      } else {
        console.error("Failed to join class.");
      }
    } catch (error) {
      console.error("Error joining class:", error);
      window.location.reload();
    }
  };

  return (
    <div className="dashboard-container">
      <Navbar />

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
                <p>Class ID: {classItem.courseId}</p>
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
                    <label>Course ID</label>
                    <input
                      type="text"
                      className="form-control"
                      value={courseId}
                      onChange={(e) => setCourseId(e.target.value)}
                      required
                    />
                  </div>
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

        {/* Live Chat Section */}
        <div id="lectures" className="mt-5">
          <h1>Live Chat</h1>
          {!selectedConversation ? (
            <ConversationList
              userId={userId}
              onSelect={(conv) => {
                console.log("Joining conversation:", conv);
                navigate(`/live-class/${conv.id}`);
              }}
            />
          ) : (
            <div>
              <h2>Chatroom: {selectedConversation.title}</h2>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;

