import React, { useState } from "react";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import "../styles/CreateAccount.css";

const CreateAccount = () => {
  const [selectedRole, setSelectedRole] = useState(null);

  const togglePasswordVisibility = (inputId) => {
    const passwordInput = document.getElementById(inputId);
    passwordInput.type = passwordInput.type === "password" ? "text" : "password";
  };

  return (
    <div>
      <Navbar />

      <div className="container role-selection">
        <h2 className="text-center mb-4">Create Your Account</h2>
        <p className="text-center text-muted mb-5">Choose your role to get started</p>

        <div className="row">
          <div className="col-md-6">
            <div className="role-card text-center" onClick={() => setSelectedRole("teacher")}>
              <div className="role-icon">👩‍🏫</div>
              <h3>I'm a Teacher</h3>
              <p className="text-muted">Create and manage classes, assignments, and track student progress</p>
            </div>
          </div>
          <div className="col-md-6">
            <div className="role-card text-center" onClick={() => setSelectedRole("student")}>
              <div className="role-icon">👨‍🎓</div>
              <h3>I'm a Student</h3>
              <p className="text-muted">Join classes, submit assignments, and collaborate with classmates</p>
            </div>
          </div>
        </div>

        {/* Teacher Registration Form */}
        {selectedRole === "teacher" && (
          <div className="modal-content mt-4">
            <div className="modal-header">
              <h5 className="modal-title">Teacher Registration</h5>
            </div>
            <div className="modal-body">
              <form>
                <div className="form-group">
                  <label>Full Name</label>
                  <input type="text" className="form-control" required />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" className="form-control" required />
                </div>
                <div className="form-group password-field">
                  <label>Password</label>
                  <input type="password" className="form-control" id="teacherPassword" required />
                  <button type="button" className="password-toggle" onClick={() => togglePasswordVisibility("teacherPassword")}>
                    👁️
                  </button>
                </div>
                <div className="form-group">
                  <label>Subject Area</label>
                  <input type="text" className="form-control" required />
                </div>
                <div className="form-group">
                  <label>School Name</label>
                  <input type="text" className="form-control" required />
                </div>
                <button type="submit" className="btn btn-primary mt-3">Create Teacher Account</button>
              </form>
            </div>
          </div>
        )}

        {/* Student Registration Form */}
        {selectedRole === "student" && (
          <div className="modal-content mt-4">
            <div className="modal-header">
              <h5 className="modal-title">Student Registration</h5>
            </div>
            <div className="modal-body">
              <form>
                <div className="form-group">
                  <label>Full Name</label>
                  <input type="text" className="form-control" required />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" className="form-control" required />
                </div>
                <div className="form-group password-field">
                  <label>Password</label>
                  <input type="password" className="form-control" id="studentPassword" required />
                  <button type="button" className="password-toggle" onClick={() => togglePasswordVisibility("studentPassword")}>
                    👁️
                  </button>
                </div>
                <div className="form-group">
                  <label>School Name</label>
                  <input type="text" className="form-control" required />
                </div>
                <button type="submit" className="btn btn-primary mt-3">Create Student Account</button>
              </form>
            </div>
          </div>
        )}
      </div>

      <LoginModal />
    </div>
  );
};

export default CreateAccount;
