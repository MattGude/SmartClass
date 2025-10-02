import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from "react-router-dom";
import { BACKEND_URL } from "../config.js";
import { loginUser } from "../utils/handleLogin.js";
import { apiFetch } from "../utils/apiFetch";

const RegistrationModal = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    role: '',
  });
  const [error, setError] = useState("");
  const [bootstrapInstance, setBootstrapInstance] = useState(null);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const modalRef = useRef(null);

  // This useEffect hook initializes the Bootstrap modal when the component mounts.
  // We're now storing the imported 'bootstrap' object in a state variable.
  useEffect(() => {
    // Dynamically import Bootstrap's JS
    import('bootstrap/dist/js/bootstrap.bundle.min.js').then(bootstrap => {
      setBootstrapInstance(bootstrap);
      if (modalRef.current) {
        new bootstrap.Modal(modalRef.current);
      }
    }).catch(err => {
      console.error("Failed to load Bootstrap's JS bundle:", err);
    });
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError(""); // Reset any previous errors
    setIsLoading(true);

    // Construct the data object to send to the backend
    const data = {
      email: formData.email,
      username: formData.username,
      password: formData.password,
      realName: formData.fullName,
      baseRole: formData.role.toUpperCase()
    };
  
    try {
      let response;
      let endpoint = '';
      
      // Determine the correct endpoint based on the selected role
      if (data.baseRole === "STUDENT") {
        endpoint = "/api/auth/createaccount/student";
      } else if (data.baseRole === "PROFESSOR") {
        endpoint = "/api/auth/createaccount/professor";
      }

      console.log("Sending:", JSON.stringify(data));
      
      response = await apiFetch(
        endpoint,
        {
          mode: "cors",
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        }
      );
  
      if (response.ok) {
        console.log("Registration successful.");
        // Close the modal using the stored bootstrap instance
        if (bootstrapInstance) {
          const modalInstance = bootstrapInstance.Modal.getInstance(modalRef.current);
          if (modalInstance) {
            modalInstance.hide();
          }
        }

        // Log the user in with the new credentials
        try {
          const { destination, error: loginError } = await loginUser(data.email, data.password);
          if (loginError) {
            setError("Account created successfully! Login manually.");
          } else {
            console.log("Auto-login success! Navigating to:", destination);
            navigate(destination);
          }
        } catch (loginErr) {
          console.error("Auto-login failed:", loginErr);
          setError("Account created successfully! Login manually.")
        }
      } else {
        let errorMessage = "Registration failed. Try again.";
        try {
          const contentType = response.headers.get("Content-Type");
          if (contentType && contentType.includes("application/json")) {
            const result = await response.json();
            errorMessage = result.message || errorMessage;
          } else {
            const resultText = await response.text();
            errorMessage = resultText || errorMessage;
          }
        } catch (parseError) {
          console.warn("Could not parse error response:", parseError);
        }
        setError(errorMessage);
      }
    } catch (err) {
      console.error("Registration error", err);
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
  <div className="modal fade show" id="registrationModal" tabIndex="-1" aria-labelledby="registrationModalLabel" aria-hidden="false" style={{display: 'block'}} ref={modalRef}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title" id="registrationModalLabel">Register to SmartClass</h5>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            ></button>
          </div>
          <div className="modal-body">
            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}
            <form onSubmit={handleFormSubmit}>
              {/* Full Name Field */}
              <div className="form-group mb-3">
                <label htmlFor="fullName">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  id="fullName"
                  name="fullName"
                  required
                  placeholder="Enter full name"
                  value={formData.fullName}
                  onChange={handleInputChange}
                />
              </div>

              {/* Username Field */}
              <div className="form-group mb-3">
                <label htmlFor="username">Username</label>
                <input
                  type="text"
                  className="form-control"
                  id="username"
                  name="username"
                  required
                  placeholder="Enter username"
                  value={formData.username}
                  onChange={handleInputChange}
                />
              </div>

              {/* Email Field */}
              <div className="form-group mb-3">
                <label htmlFor="email">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  name="email"
                  required
                  placeholder="Enter email"
                  value={formData.email}
                  onChange={handleInputChange}
                />
              </div>

              {/* Password Field */}
              <div className="form-group mb-3">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  name="password"
                  required
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleInputChange}
                />
              </div>

              {/* Role Selection Field */}
              <div className="form-group mb-3">
                <label htmlFor="role">I am a...</label>
                <select
                  id="role"
                  name="role"
                  required
                  className="form-select"
                  value={formData.role}
                  onChange={handleInputChange}
                >
                  <option value="">Select a role</option>
                  <option value="student">Student</option>
                  <option value="professor">Professor</option>
                </select>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="btn btn-primary w-100"
                aria-label="Create Account"
                data-testid="create-account-btn"
              >
                Create Account
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistrationModal;
