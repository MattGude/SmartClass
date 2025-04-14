import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import { useNavigate } from "react-router-dom"; // useNavigate for redirection
import "../styles/CreateAccount.css";

const CreateAccount = () => {
  const [accountType, setRole] = useState(""); // Track the user's role (student/teacher)
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [subjectArea, setSubjectArea] = useState(""); // Only for teacher registration
  const [error, setError] = useState("");
  const navigate = useNavigate(); // Hook to navigate to other pages

  useEffect(() => {
    import("bootstrap/dist/js/bootstrap.bundle.min");
  }, []);

  // Function to toggle password visibility
  const togglePassword = (inputId) => {
    const passwordInput = document.getElementById(inputId);
    if (passwordInput.type === "password") {
      passwordInput.type = "text";
    } else {
      passwordInput.type = "password";
    }
  };

  // Handle form submission for student or teacher registration
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); // Reset any previous errors
    // Prepare data based on the role
    const data = {
      email,
      username: fullName.split(" ")[0], // Assuming username is the first name
      password,
      accountType,

      // schoolName,
      // subjectArea,
    };
    console.log;

    console.log(JSON.stringify(data));

    try {
      let response;
      if (accountType === "student") {
        response = await fetch(
          "http://sddec25-10.ece.iastate.edu:8080/api/auth/createaccount/student",
          {
            mode: "cors",
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
          }
        );
      } else if (accountType === "professor") {
        response = await fetch(
          "http://sddec25-10.ece.iastate.edu:8080/api/auth/createaccount/professor",
          {
            mode: "cors",
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
          }
        );
      }

      console.log(response);
      if (response.ok) {
        // Hide the modal using Bootstrap's API
        const modalElement = document.getElementById("loginModal");
        if (window.bootstrap && window.bootstrap.Modal) {
          const modal = bootstrap.Modal.getInstance(modalElement);
          if (modal) {
            modal.hide(); // This will properly hide the modal
          }
        }

        // Manually remove the backdrop to stop the dimming effect
        const backdrop = document.querySelector(".modal-backdrop");
        if (backdrop) {
          backdrop.remove(); // Removes the dimming backdrop
        }

        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const result = await response.json();
          // you can log result.message if you need it
        } else {
          const resultText = await response.text(); // fallback for plain text
          console.log(resultText); // optional
        }

        if (accountType === "student") {
          window.location.reload();
          navigate("/student-dashboard");
        } else if (accountType === "professor") {
          window.location.reload();
          navigate("/teacher-dashboard");
        }
      } else {
        try {
          const result = await response.json();
          setError(result.message || "Registration failed. Please try again.");
        } catch (err) {
          const errorText = await response.text();
          setError(errorText || "Registration failed. Please try again.");
        }
      }
    } catch (err) {
      console.error("Registration error", err);
      setError("An error occurred. Please try again.");
    }
  };

  return (
    <div>
      <Navbar />

      {/* Role Selection */}
      <div className="container role-selection">
        <h2 className="text-center mb-4">Create Your Account</h2>
        <p className="text-center text-muted mb-5">
          Choose your role to get started
        </p>

        <div className="row">
          <div className="col-md-6">
            <div
              className="role-card text-center"
              data-bs-toggle="modal"
              data-bs-target="#teacherModal"
              onClick={() => setRole("professor")} // Set role to teacher
            >
              <div className="role-icon">👩‍🏫</div>
              <h3>I'm a Teacher</h3>
              <p className="text-muted">
                Create and manage classes, assignments, and track student
                progress
              </p>
            </div>
          </div>
          <div className="col-md-6">
            <div
              className="role-card text-center"
              data-bs-toggle="modal"
              data-bs-target="#studentModal"
              onClick={() => setRole("student")} // Set role to student
            >
              <div className="role-icon">👨‍🎓</div>
              <h3>I'm a Student</h3>
              <p className="text-muted">
                Join classes, submit assignments, and collaborate with
                classmates
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Teacher Registration Modal */}
      <div
        className="modal fade"
        id="teacherModal"
        tabIndex="-1"
        aria-labelledby="teacherModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Register as a Teacher</h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
              ></button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    placeholder="Enter full name"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="Enter email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="form-group password-field">
                  <label>Password</label>
                  <input
                    type="password"
                    id="teacherPassword"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => togglePassword("teacherPassword")}
                  >
                    👁️
                  </button>
                </div>
                <div className="form-group">
                  <label>Subject Area</label>
                  <input
                    type="text"
                    className="form-control"
                    value={subjectArea}
                    onChange={(e) => setSubjectArea(e.target.value)}
                    required
                    placeholder="Enter subject area"
                    value={subjectArea}
                    onChange={(e) => setSubjectArea(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>School Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    required
                    placeholder="Enter school name"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                  />
                </div>
                <div className="form-check mb-3">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="teacherTerms"
                    required
                  />
                  <label className="form-check-label">
                    I agree to the Terms and Conditions
                  </label>
                </div>
                <button type="submit" className="btn btn-primary w-100">
                  Create Teacher Account
                </button>
              </form>
              {error && <p className="text-danger">{error}</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Student Registration Modal */}
      <div
        className="modal fade"
        id="studentModal"
        tabIndex="-1"
        aria-labelledby="studentModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Register as a Student</h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
              ></button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    placeholder="Enter full name"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="Enter email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="form-group password-field">
                  <label>Password</label>
                  <input
                    type="password"
                    id="studentPassword"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => togglePassword("studentPassword")}
                  >
                    👁️
                  </button>
                </div>
                <div className="form-group">
                  <label>School Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    required
                    placeholder="Enter school name"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                  />
                </div>
                <div className="form-check mb-3">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="studentTerms"
                    required
                  />
                  <label className="form-check-label">
                    I agree to the Terms and Conditions
                  </label>
                </div>
                <button type="submit" className="btn btn-primary w-100">
                  Create Student Account
                </button>
              </form>
              {error && <p className="text-danger">{error}</p>}
            </div>
          </div>
        </div>
      </div>

      <LoginModal />
    </div>
  );
};

export default CreateAccount;
