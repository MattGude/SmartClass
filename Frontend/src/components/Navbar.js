import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "../styles/Navbar.css";
import { apiFetch } from "../utils/apiFetch";

const Navbar = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [username, setUsername] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  // Checks backend + localStorage for login state
  const checkLoginStatus = async () => {
    try {
      // Step 1: Try session verification via backend
      const res = await apiFetch("/api/auth/me");
      if (res.ok) {
        const user = await res.json();
        console.log("Verified session via /me:", user);
        setIsLoggedIn(true);
        setUserRole(user.baseRole?.toLowerCase());
        setUsername(user.username);

        // Update localStorage in case it's missing
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("username", user.username);
        localStorage.setItem("baseRole", user.baseRole);
        localStorage.setItem("email", user.email);
        localStorage.setItem("id", user.id);
        return;
      }
    } catch (err) {
      console.warn("Session check failed:", err);
    }

    // Step 2: Fallback to localStorage
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      if (parsedUser.username) {
        console.log("Using localStorage for Navbar state:", parsedUser);
        setIsLoggedIn(true);
        setUserRole(parsedUser.baseRole?.toLowerCase() || parsedUser.base_role?.toLowerCase());
        setUsername(parsedUser.username);
        return;
      }
    }

    // Step 3: Not logged in
    setIsLoggedIn(false);
    setUserRole(null);
    setUsername("");
  };

  // Re-run whenever user navigates or state might change
  useEffect(() => {
    checkLoginStatus();
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
      console.log("Logged out from backend");
    } catch (err) {
      console.warn("Logout request failed:", err);
    }

    // Clear all stored data
    localStorage.clear();
    setIsLoggedIn(false);
    setUserRole(null);
    setUsername("");

    // Redirect
    navigate("/");
    window.location.reload();
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light fixed-top">
      <div className="container-fluid">
        <Link className="navbar-brand" to="/">
          SmartClass
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarContent">
          <ul className="navbar-nav mr-auto">
            {userRole === "student" && (
              <li className="nav-item">
                <Link className="nav-link" to="/student-dashboard">
                  Student Dashboard
                </Link>
              </li>
            )}
            {userRole === "professor" && (
              <li className="nav-item">
                <Link className="nav-link" to="/teacher-dashboard">
                  Teacher Dashboard
                </Link>
              </li>
            )}
          </ul>

          <div className="auth-buttons">
            {!isLoggedIn ? (
              <>
                <button
                  className="btn btn-outline-primary me-2"
                  data-bs-toggle="modal"
                  data-bs-target="#loginModal"
                >
                  Log In
                </button>
                <button
                  className="btn btn-primary"
                  data-bs-toggle="modal"
                  data-bs-target="#registrationModal"
                >
                  Create Account
                </button>
              </>
            ) : (
              <>
                <span className="navbar-text me-3">
                  Welcome, {username || "User"}
                </span>
                <button onClick={handleLogout} className="btn btn-danger">
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
