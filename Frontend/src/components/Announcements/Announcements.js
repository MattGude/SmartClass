// import React, { useState, useEffect } from "react";
// import { apiFetch } from "../../utils/apiFetch";
// import { BACKEND_URL } from "../../config";

// const Announcements = ({ classId }) => {
//   const [announcements, setAnnouncements] = useState([]);
//   const [newAnnouncement, setNewAnnouncement] = useState("");
//   const [isTeacher, setIsTeacher] = useState(false); // assume we store role
//   const [loading, setLoading] = useState(true);

//   const teacherId = localStorage.getItem("id");
//   const role = localStorage.getItem("role"); // assuming backend provides this
//   const realName = localStorage.getItem("realName") || "Unknown Teacher";

//   useEffect(() => {
//     if (role === "teacher") {
//       setIsTeacher(true);
//     }
//   }, [role]);

//   const fetchAnnouncements = async () => {
//     try {
//       const response = await apiFetch(`/api/class/announcements/${classId}`);
//       if (response.ok) {
//         const data = await response.json();
//         setAnnouncements(data);
//       } else {
//         console.error("Failed to fetch announcements");
//       }
//     } catch (err) {
//       console.error("Error fetching announcements:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchAnnouncements();
//   }, [classId]);

//   const handlePostAnnouncement = async (e) => {
//     e.preventDefault();
//     if (!newAnnouncement.trim()) return;

//     try {
//       const response = await apiFetch(`/api/class/announcements/post`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           classId,
//           teacherId,
//           content: newAnnouncement,
//           postedBy: realName,
//           timestamp: new Date().toISOString(),
//         }),
//       });

//       if (response.ok) {
//         setNewAnnouncement("");
//         await fetchAnnouncements();
//       } else {
//         console.error("Failed to post announcement");
//       }
//     } catch (error) {
//       console.error("Error posting announcement:", error);
//     }
//   };

//   const handleDelete = async (announcementId) => {
//     if (!window.confirm("Are you sure you want to delete this announcement?"))
//       return;

//     try {
//       const response = await apiFetch(
//         `/api/class/announcements/delete/${announcementId}`,
//         {
//           method: "DELETE",
//         }
//       );

//       if (response.ok) {
//         await fetchAnnouncements();
//       } else {
//         console.error("Failed to delete announcement");
//       }
//     } catch (error) {
//       console.error("Error deleting announcement:", error);
//     }
//   };

//   return (
//     <div className="bg-white rounded p-4 shadow-sm mb-5 border border-light">
//       <h4 className="fw-bold mb-3">Class Announcements</h4>

//       {isTeacher && (
//         <form onSubmit={handlePostAnnouncement} className="mb-4">
//           <textarea
//             className="form-control mb-2"
//             placeholder="Write a new announcement..."
//             value={newAnnouncement}
//             onChange={(e) => setNewAnnouncement(e.target.value)}
//             rows={3}
//           />
//           <button type="submit" className="btn btn-primary">
//             Post Announcement
//           </button>
//         </form>
//       )}

//       {loading ? (
//         <p>Loading announcements...</p>
//       ) : announcements.length === 0 ? (
//         <p className="text-muted">No announcements yet.</p>
//       ) : (
//         <div className="announcement-list">
//           {announcements.map((a) => (
//             <div
//               key={a.id}
//               className="p-3 mb-3 bg-light rounded border border-secondary-subtle"
//             >
//               <div className="d-flex justify-content-between align-items-center">
//                 <p className="mb-1 fw-bold">{a.content}</p>
//                 <small className="text-muted">
//                   {new Date(a.timestamp).toLocaleString()}
//                 </small>
//               </div>
//               <p className="text-secondary mb-1">
//                 Posted by: {a.postedBy || "Teacher"}
//               </p>
//               {isTeacher && (
//                 <button
//                   className="btn btn-sm btn-outline-danger mt-2"
//                   onClick={() => handleDelete(a.id)}
//                 >
//                   Delete
//                 </button>
//               )}
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// export default Announcements;
