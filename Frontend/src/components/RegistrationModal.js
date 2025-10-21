import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { useNavigate } from "react-router-dom";
import { BACKEND_URL } from "../config.js";
import { loginUser } from "../utils/handleLogin.js";
import { apiFetch } from "../utils/apiFetch";

// 1. Use forwardRef to allow the parent to pass a ref to control the modal
const RegistrationModal = forwardRef((props, ref) => {
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    role: '',
  });
  const [error, setError] = useState("");
  // Removed bootstrapInstance state since we store the instance on modalRef.current
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const modalRef = useRef(null); // Ref to the modal DOM element

  // 2. Initialize the Bootstrap Modal instance and ensure it is hidden
  useEffect(() => {
    let bootstrapModal = null;
    let bootstrapInstance = null;

    // Dynamically import Bootstrap's JS
    import('bootstrap/dist/js/bootstrap.bundle.min.js').then(bootstrap => {
      bootstrapInstance = bootstrap;
      if (modalRef.current) {
        // Create the modal instance
        bootstrapModal = new bootstrap.Modal(modalRef.current, {
            // Options here if needed, like { backdrop: 'static' }
        });
        
        // Store the instance directly on the ref's current object
        modalRef.current.bsModalInstance = bootstrapModal;
        modalRef.current.bootstrap = bootstrap; // Store bootstrap object if needed for getInstance later
        
        // Ensure the modal is hidden and the backdrop/body classes are cleared
        bootstrapModal.hide(); 
      }
    }).catch(err => {
      console.error("Failed to load Bootstrap's JS bundle:", err);
    });

    // Clean up the modal instance on component unmount
    return () => {
        if (modalRef.current && modalRef.current.bsModalInstance) {
            modalRef.current.bsModalInstance.dispose();
            modalRef.current.bsModalInstance = null;
        }
    };
  }, []);

  // 3. Expose show/hide methods to the parent component via the ref
  useImperativeHandle(ref, () => ({
    show: () => {
      const modalInstance = modalRef.current?.bsModalInstance;
      if (modalInstance) {
        modalInstance.show();
        // Clear form/errors when opening
        setError('');
        setFormData({
            fullName: '',
            username: '',
            email: '',
            password: '',
            role: '',
        });
      }
    },
    hide: () => {
        const modalInstance = modalRef.current?.bsModalInstance;
        if (modalInstance) {
            modalInstance.hide();
        }
    }
  }));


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
        // Close the modal using the stored instance
        const modalInstance = modalRef.current?.bsModalInstance;
        if (modalInstance) {
            modalInstance.hide();
        }

        // Log the user in with the new credentials
        try {
          const { destination, error: loginError } = await loginUser(data.email, data.password);
          if (loginError) {
            // Since the modal is closed, this error needs to be handled by the parent component
            console.error("Account created successfully! Login manually.");
          } else {
            console.log("Auto-login success! Navigating to:", destination);
            navigate(destination);
          }
        } catch (loginErr) {
          console.error("Auto-login failed:", loginErr);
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
    // 4. IMPORTANT: Clean the DOM markup! 
    // Remove className="... show" and style={{display: 'block'}}
    // Change aria-hidden to "true" (Bootstrap's default state for a hidden modal)
    <div className="modal fade" id="registrationModal" tabIndex="-1" aria-labelledby="registrationModalLabel" aria-hidden="true" ref={modalRef}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title" id="registrationModalLabel">Register to SmartClass</h5>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
              disabled={isLoading}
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
                  disabled={isLoading}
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
                  disabled={isLoading}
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
                  disabled={isLoading}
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
                  disabled={isLoading}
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
                  disabled={isLoading}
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
                disabled={isLoading}
              >
                {isLoading ? 'Creating...' : 'Create Account'}
              </button>
              <div className="text-center mt-3">
                <hr />
                <p className="mb-2">Are you an Iowa State student or professor?</p>
                <a
                  href={`${BACKEND_URL}/api/auth/globus/login`}
                  className="btn btn-outline-secondary w-100"
                >
                  <img
                    src="/globus-icon.png"
                    alt="Globus logo"
                    style={{ width: "20px", marginRight: "8px", verticalAlign: "middle" }}
                  />
                  Sign in with Iowa State (Globus)
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
});

export default RegistrationModal;