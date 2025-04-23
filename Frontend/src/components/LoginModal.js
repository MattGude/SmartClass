import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BACKEND_URL } from "../config.js";

const LoginModal = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate(); // Hook to navigate to other pages

  // Check if user is already logged in
  useEffect(() => {
    const token = localStorage.getItem("token");
    const rawUser = localStorage.getItem("user");
    const user = rawUser ? JSON.parse(rawUser) : null;
    const role = user?.base_role?.toLowerCase();

    if (token && role) {
      let destination = "/";
      if (role === "student") {
        destination = "/student-dashboard";
      } else if (role === "professor") {
        destination = "/teacher-dashboard";
      } else if (role === "ta") {
        destination = "/ta-dashboard";
      }
      navigate(destination);
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      console.log(JSON.stringify({ email, password }));
      const response = await fetch(BACKEND_URL + "/api/auth/login", {
        mode: "cors",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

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

        if (data) {
          const user = data.user;

          // Store individual user fields
          localStorage.setItem("id", user.id);
          console.log("Added " + user.id + " to localStorage");
          localStorage.setItem("username", user.username);
          console.log("Added " + user.username + " to localStorage");
          localStorage.setItem("email", user.email);
          console.log("Added " + user.email + " to localStorage");
          localStorage.setItem("baseRole", user.baseRole);
          console.log("Added " + user.baseRole + " to localStorage");
          localStorage.setItem("realName", user.realName);
          console.log("Added " + user.realName + " to localStorage");
          localStorage.setItem("createdAt", user.createdAt);
          console.log("Added " + user.createdAt + " to localStorage");
          localStorage.setItem("roles", JSON.stringify(user.roles));
          console.log("Added " + user.roles + " to localStorage");

          // Store full user object for navbar
          const userPayload = {
            id: user.id,
            username: user.username,
            email: user.email,
            base_role: user.baseRole?.toLowerCase(),
            realName: user.realName,
            createdAt: user.createdAt,
            roles: user.roles,
          };
          localStorage.setItem("user", JSON.stringify(userPayload));
          console.log("Saved full user object:", userPayload);

          if (rememberMe) {
            localStorage.setItem("rememberMe", "true");
          }

          // Hide the modal using Bootstrap's API
          const modalElement = document.getElementById("loginModal");
          if (window.bootstrap && window.bootstrap.Modal) {
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
              modal.hide();
            }
          }

          // Manually remove the backdrop
          const backdrop = document.querySelector(".modal-backdrop");
          if (backdrop) {
            backdrop.remove();
          }

          const normalizedRole = user.baseRole?.toLowerCase();
          let destination = "/";

          if (normalizedRole === "student") {
            destination = "/student-dashboard";
          } else if (normalizedRole === "professor") {
            destination = "/teacher-dashboard";
          }

          setTimeout(() => {
            navigate(destination);
          }, 500);
        }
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
