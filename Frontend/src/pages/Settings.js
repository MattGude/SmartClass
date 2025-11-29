import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Settings.css";
import { apiFetch } from "../utils/apiFetch";
import { getItem, setItem } from "../utils/localStorage";

const Settings = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    realName: "",
    username: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  // Fetch user data on mount
  useEffect(() => {
    const checkLoginAndLoadUser = async () => {
      try {
        // Check if user is logged in via backend
        const res = await apiFetch("/api/auth/me");
        if (res.ok) {
          const user = await res.json();
          setIsLoggedIn(true);
          setFormData((prev) => ({
            ...prev,
            realName: user.realName || "",
            username: user.username || "",
            userId: user.id,
          }));
          setLoading(false);
          return;
        }
      } catch (err) {
        console.warn("Backend auth check failed:", err);
      }

      // Fallback to localStorage
      const storedUser = getItem("user");
      if (storedUser) {
        try {
          const user = JSON.parse(storedUser);
          if (user.username) {
            setIsLoggedIn(true);
            setFormData((prev) => ({
              ...prev,
              realName: user.realName || "",
              username: user.username || "",
              userId: user.id,
            }));
            setLoading(false);
            return;
          }
        } catch (err) {
          console.error("Error parsing stored user:", err);
        }
      }

      // Not logged in, redirect to home
      navigate("/");
    };

    checkLoginAndLoadUser();
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.realName.trim()) {
      setMessage({ type: "error", text: "Name cannot be empty." });
      return false;
    }

    if (!formData.username.trim()) {
      setMessage({ type: "error", text: "Username cannot be empty." });
      return false;
    }

    if (formData.newPassword || formData.confirmPassword) {
      if (!formData.currentPassword) {
        setMessage({ type: "error", text: "Current password is required to change password." });
        return false;
      }

      if (formData.newPassword !== formData.confirmPassword) {
        setMessage({ type: "error", text: "New passwords do not match." });
        return false;
      }

      if (formData.newPassword.length < 6) {
        setMessage({ type: "error", text: "New password must be at least 6 characters." });
        return false;
      }
    }

    return true;
  };

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setMessage({ type: "", text: "" });

    try {
      const updatePayload = {
        userId: formData.userId,
        realName: formData.realName,
        username: formData.username,
      };

      // If user is changing password
      if (formData.newPassword) {
        updatePayload.currentPassword = formData.currentPassword;
        updatePayload.newPassword = formData.newPassword;
      }

      const response = await apiFetch("/api/auth/update-profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatePayload),
      });

      if (response.ok) {
        // Use the response from update-profile to update localStorage
        const updatedUser = await response.json();
        setItem("username", updatedUser.username);
        setItem("realName", updatedUser.realName);
        setItem("user", JSON.stringify(updatedUser));

        setMessage({ type: "success", text: "Profile updated successfully!" });

        // Clear password fields
        setFormData((prev) => ({
          ...prev,
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        }));
      } else {
        const errorData = await response.json();
        setMessage({
          type: "error",
          text: errorData.message || "Failed to update profile.",
        });
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      setMessage({
        type: "error",
        text: "An error occurred. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="settings-page">
        <Navbar />
        <div className="container settings-container mt-5">
          <div className="text-center">
            <p>Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return null;
  }

  return (
    <div className="settings-page">
      <Navbar />
      <div className="container settings-container">
        <div className="settings-card">
          <h2 className="settings-title">Account Settings</h2>

          {message.text && (
            <div className={`alert alert-${message.type === "success" ? "success" : "danger"}`} role="alert">
              {message.text}
            </div>
          )}

          <form onSubmit={handleSaveChanges}>
            {/* Name Field */}
            <div className="mb-4">
              <label htmlFor="realName" className="form-label">
                Full Name
              </label>
              <input
                type="text"
                className="form-control"
                id="realName"
                name="realName"
                value={formData.realName}
                onChange={handleInputChange}
                placeholder="Enter your full name"
              />
            </div>

            {/* Username Field */}
            <div className="mb-4">
              <label htmlFor="username" className="form-label">
                Username
              </label>
              <input
                type="text"
                className="form-control"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                placeholder="Enter your username"
              />
            </div>

            {/* Password Section */}
            <div className="password-section">
              <h5 className="section-title">Change Password (Optional)</h5>
              <p className="section-subtitle">Leave blank if you don't want to change your password</p>

              <div className="mb-4">
                <label htmlFor="currentPassword" className="form-label">
                  Current Password
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="currentPassword"
                  name="currentPassword"
                  value={formData.currentPassword}
                  onChange={handleInputChange}
                  placeholder="Enter your current password"
                />
              </div>

              <div className="mb-4">
                <label htmlFor="newPassword" className="form-label">
                  New Password
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="newPassword"
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleInputChange}
                  placeholder="Enter new password"
                />
              </div>

              <div className="mb-4">
                <label htmlFor="confirmPassword" className="form-label">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="Confirm new password"
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="button-group">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate(-1)}
                disabled={submitting}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Settings;
