// Moved to RegistrationModal.js
// Popup registration component instead of separate page


// import React, { useEffect, useState } from "react";
// import Navbar from "../components/Navbar";
// import LoginModal from "../components/LoginModal";
// import { useNavigate } from "react-router-dom"; // useNavigate for redirection
// import "../styles/CreateAccount.css";
// import { BACKEND_URL } from "../config.js";
// import "../utils/handleLogin.js";
// import { loginUser } from "../utils/handleLogin.js";

// const CreateAccount = () => {
//   const [baseRole, setbaseRole] = useState(""); // Track the user's role (student/teacher)
//   const [realName, setrealName] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [username, setUsername] = useState("");
//   const [subjectArea, setSubjectArea] = useState(""); // Only for teacher registration
//   const [error, setError] = useState("");
//   const navigate = useNavigate(); // Hook to navigate to other pages

//   useEffect(() => {
//     import("bootstrap/dist/js/bootstrap.bundle.min");
//   }, []);

//   // Function to toggle password visibility
//   const togglePassword = (inputId) => {
//     const passwordInput = document.getElementById(inputId);
//     if (passwordInput.type === "password") {
//       passwordInput.type = "text";
//     } else {
//       passwordInput.type = "password";
//     }
//   };

//   // Handle form submission for student or professor registration
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError(""); // Reset any previous errors
  
//     const data = {
//       email,
//       username,
//       password,
//       realName,
//       baseRole
//     };
  
//     try {
//       let response;
//       console.log("Sending: " + JSON.stringify(data));
//       if (baseRole === "STUDENT") {
//         response = await fetch(
//           BACKEND_URL + "/api/auth/createaccount/student",
//           {
//             mode: "cors",
//             method: "POST",
//             headers: {
//               "Content-Type": "application/json",
//             },
//             body: JSON.stringify(data),
//           }
//         );
//       } else if (baseRole === "PROFESSOR") {
//         response = await fetch(
//           BACKEND_URL + "/api/auth/createaccount/professor",
//           {
//             mode: "cors",
//             method: "POST",
//             headers: {
//               "Content-Type": "application/json",
//             },
//             body: JSON.stringify(data),
//           }
//         );
//       }
  
//       if (response.ok) {
//         const contentType = response.headers.get("Content-Type");
  
//         let result;
//         if (contentType && contentType.includes("application/json")) {
//           result = await response.json(); // If response is JSON, parse it
//         } else {
//           const resultText = await response.text();
//           console.log(resultText); // Log the plain text response
//           setError(resultText || "Registration failed. Please try again.");
//         }
  
//         // Redirect the user based on their role
//         if (baseRole === "STUDENT") {
//           navigate("/student-dashboard");
//         } else if (baseRole === "PROFESSOR") {
//           navigate("/teacher-dashboard");
//         }
//         // window.location.reload(); // Reload the page to reflect changes
//          console.log("Logging in with", data.email, data.password);
//             const {user, destination, error } = await loginUser(data.email, data.password);
//             if (error) {
//               setError(error);
//             } else {
//               console.log(destination)
//               navigate(destination);
//               window.location.reload();
//             }
          
        
//       } else {
//         const contentType = response.headers.get("Content-Type");
//         let result;
//         if (contentType && contentType.includes("application/json")) {
//           result = await response.json();
//           setError(result.message || "Registration failed. Please try again.");
//         } else {
//           const resultText = await response.text();
//           setError(resultText || "Registration failed. Please try again.");
//         }
//       }
//     } catch (err) {
//       console.error("Registration error", err);
//       setError("An error occurred. Please try again.");
//     }

//   };
  

//   return (
//     <div>
//       <Navbar />

//       {/* Role Selection */}
//       <div className="container role-selection">
//         <h2 className="text-center mb-4">Create Your Account</h2>
//         <p className="text-center text-muted mb-5">
//           Choose your role to get started
//         </p>

//         <div className="row">
//           <div className="col-md-6">
//             <div
//               className="role-card text-center"
//               data-bs-toggle="modal"
//               data-bs-target="#teacherModal"
//               onClick={() => setbaseRole("PROFESSOR")} // Set role to teacher
//             >
//               <div className="role-icon">👩‍🏫</div>
//               <h3>I'm a Teacher</h3>
//               <p className="text-muted">
//                 Create and manage classes, assignments, and track student
//                 progress Create and manage classes, assignments, and track
//                 student progress
//               </p>
//             </div>
//           </div>
//           <div className="col-md-6">
//             <div
//               className="role-card text-center"
//               data-bs-toggle="modal"
//               data-bs-target="#studentModal"
//               onClick={() => setbaseRole("STUDENT")} // Set role to student
//             >
//               <div className="role-icon">👨‍🎓</div>
//               <h3>I'm a Student</h3>
//               <p className="text-muted">
//                 Join classes, submit assignments, and collaborate with
//                 classmates Join classes, submit assignments, and collaborate
//                 with classmates
//               </p>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Teacher Registration Modal */}
//       <div
//         className="modal fade"
//         id="teacherModal"
//         tabIndex="-1"
//         aria-labelledby="teacherModalLabel"
//         aria-hidden="true"
//       >
//         <div className="modal-dialog modal-dialog-centered">
//           <div className="modal-content">
//             <div className="modal-header">
//               <h5 className="modal-title">Register as a Teacher</h5>
//               <button
//                 type="button"
//                 className="btn-close"
//                 data-bs-dismiss="modal"
//               ></button>
//             </div>
//             <div className="modal-body">
//               <form onSubmit={handleSubmit}>
//                 <div className="form-group">
//                   <label>Full Name</label>
//                   <input
//                     type="text"
//                     className="form-control"
//                     value={realName}
//                     onChange={(e) => setrealName(e.target.value)}
//                     required
//                     placeholder="Enter full name"
//                   />
//                 </div>
//                 <div className="form-group">
//                   <label>Email</label>
//                   <input
//                     type="email"
//                     className="form-control"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     required
//                     placeholder="Enter email"
//                   />
//                 </div>
//                 <div className="form-group password-field">
//                   <label>Password</label>
//                   <input
//                     type="password"
//                     id="teacherPassword"
//                     className="form-control"
//                     value={password}
//                     onChange={(e) => setPassword(e.target.value)}
//                     required
//                     placeholder="Enter password"
//                   />
//                   <button
//                     type="button"
//                     className="password-toggle"
//                     onClick={() => togglePassword("teacherPassword")}
//                   >
//                     👁️
//                   </button>
//                 </div>
//                 <div className="form-group">
//                   <label>Subject Area</label>
//                   <input
//                     type="text"
//                     className="form-control"
//                     value={subjectArea}
//                     onChange={(e) => setSubjectArea(e.target.value)}
//                     required
//                     placeholder="Enter subject area"
//                   />
//                 </div>
//                 <div className="form-group">
//                   <label>Username</label>
//                   <input
//                     type="text"
//                     className="form-control"
//                     value={username}
//                     onChange={(e) => setUsername(e.target.value)}
//                     required
//                     placeholder="Enter username"
//                   />
//                 </div>

//                 <div className="form-check mb-3">
//                   <input
//                     type="checkbox"
//                     className="form-check-input"
//                     id="teacherTerms"
//                     required
//                   />
//                   <label className="form-check-label">
//                     I agree to the Terms and Conditions
//                   </label>
//                 </div>
//                 <button type="submit" className="btn btn-primary w-100">
//                   Create Teacher Account
//                 </button>
//               </form>
//               {error && <p className="text-danger">{error}</p>}
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Student Registration Modal */}
//       <div
//         className="modal fade"
//         id="studentModal"
//         tabIndex="-1"
//         aria-labelledby="studentModalLabel"
//         aria-hidden="true"
//       >
//         <div className="modal-dialog modal-dialog-centered">
//           <div className="modal-content">
//             <div className="modal-header">
//               <h5 className="modal-title">Register as a Student</h5>
//               <button
//                 type="button"
//                 className="btn-close"
//                 data-bs-dismiss="modal"
//               ></button>
//             </div>
//             <div className="modal-body">
//               <form onSubmit={handleSubmit}>
//                 <div className="form-group">
//                   <label>Full Name</label>
//                   <input
//                     type="text"
//                     className="form-control"
//                     value={realName}
//                     onChange={(e) => setrealName(e.target.value)}
//                     required
//                     placeholder="Enter full name"
//                   />
//                 </div>
//                 <div className="form-group">
//                   <label>Email</label>
//                   <input
//                     type="email"
//                     className="form-control"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     required
//                     placeholder="Enter email"
//                   />
//                 </div>
//                 <div className="form-group password-field">
//                   <label>Password</label>
//                   <input
//                     type="password"
//                     id="studentPassword"
//                     className="form-control"
//                     value={password}
//                     onChange={(e) => setPassword(e.target.value)}
//                     required
//                     placeholder="Enter password"
//                   />
//                   <button
//                     type="button"
//                     className="password-toggle"
//                     onClick={() => togglePassword("studentPassword")}
//                   >
//                     👁️
//                   </button>
//                 </div>
//                 <div className="form-group">
//                   <label>Username</label>
//                   <input
//                     type="text"
//                     className="form-control"
//                     value={username}
//                     onChange={(e) => setUsername(e.target.value)}
//                     required
//                     placeholder="Enter username"
//                   />
//                 </div>

//                 <div className="form-check mb-3">
//                   <input
//                     type="checkbox"
//                     className="form-check-input"
//                     id="studentTerms"
//                     required
//                   />
//                   <label className="form-check-label">
//                     I agree to the Terms and Conditions
//                   </label>
//                 </div>
//                 <button type="submit" className="btn btn-primary w-100">
//                   Create Student Account
//                 </button>
//               </form>
//               {error && <p className="text-danger">{error}</p>}
//             </div>
//           </div>
//         </div>
//       </div>

//       <LoginModal />
//     </div>
//   );
// };

// export default CreateAccount;
