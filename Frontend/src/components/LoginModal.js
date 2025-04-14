import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const LoginModal = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate(); // Hook to navigate to other pages

  // Check if user is already logged in
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      // If token exists, redirect to dashboard
      navigate("/student-dashboard");
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(
        "http://sddec25-10.ece.iastate.edu:8080/api/auth/login/student",
        {
          mode: "cors",
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const contentType = response.headers.get("content-type");
      let data;

      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();
        data = { message: text || "Login failed" };
      }

      if (response.ok) {
        console.log("Login successful:", data);

        // Save token and email to localStorage
        if (data) {
          localStorage.setItem("email", email);
          console.log("Added " + email + " to localStorage");
          // TODO ADD account type to local storage
          // Switch nav bar, if student account only show student dashboard,
          // if professor account show professor dashboard, if none, show example dashboard

          if (rememberMe) {
            localStorage.setItem("rememberMe", "true");
          }
        }

        // Hide the modal using Bootstrap's API
        const modalElement = document.getElementById("loginModal");
        if (window.bootstrap && window.bootstrap.Modal) {
          const modal = bootstrap.Modal.getInstance(modalElement);
          if (modal) {
            modal.hide();
          }
        }

        // Manually remove the backdrop to stop the dimming effect
        const backdrop = document.querySelector(".modal-backdrop");
        if (backdrop) {
          backdrop.remove();
        }

        // Navigate to the student dashboard after successful login
        setTimeout(() => {
          navigate("/student-dashboard");
        }, 500); // Give the reload some time before navigating
      } else {
        setError(data.message || `Error ${response.status}: Login failed`);
      }
    } catch (error) {
      console.error("Error during login:", error);
      setError("Network error. Please try again.");
    }
  };

  return (
    <div className="modal fade" id="loginModal">
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Login to SmartClass</h5>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
            ></button>
          </div>
          <div className="modal-body">
            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}
            <form onSubmit={handleLogin}>
              <div className="form-group mb-3">
                <label>Email</label>
                {/* Email input */}
                <input
                  type="email"
                  className="form-control"
                  required
                  placeholder="Enter email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="form-group mb-3">
                <label>Password</label>
                {/* Password Input */}
                <input
                  type="password"
                  className="form-control"
                  required
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="form-check mb-3">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <label className="form-check-label">Remember me</label>
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                onClick={handleLogin}
              >
                Login
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
