import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import "../styles/CreateAccount.css";

const CreateAccount = () => {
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

  // Create hooks for sending name, email, and password to backend
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [subjectArea, setSubjectArea] = useState("");
  const [school, setSchool] = useState("");

  // Send info to backend to be saved on server
  const handleSubmit = async (e) => {
    e.preventDefault();

    const newUser = { username, email, password, subjectArea, school };
    // http://localhost:8080/api/users
    //http://sddec25-10.ece.iastate.edu:8080/api/auth/createaccount/professor
    const response = await fetch("http://localhost:8080/api/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newUser),
    });
    if (response.ok) {
      const data = await response.json();
      console.log("User created:", data);
    } else {
      console.error("Failed to create user");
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
            </div>
          </div>
        </div>
      </div>
      <LoginModal />
    </div>
  );
};

export default CreateAccount;
