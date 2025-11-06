import { useNavigate } from "react-router-dom";
import { BACKEND_URL } from "../config";
import { apiFetch } from "./apiFetch";

export const loginUser = async (email, password) => {
  try {
    console.log("Login attempted for:", email);
    const response = await apiFetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const contentType = response.headers.get("content-type");
    const isJson = contentType && contentType.includes("application/json");
    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage;
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.message || "Login Failed";
      } catch {
        errorMessage = "Login Failed";
      }
      throw new Error(errorMessage);
    }
    const user = await response.json();
    // try {
    //   const meResponse = await apiFetch("/api/auth/me");
    //   if (!meResponse.ok) {
    //     throw new Error("Session verification failed");
    //   }
    // } catch (err) {
    //   console.warn("Session verification failed:", err);
    // }

    // Store user data in localStorage

    // Full user object for app context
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
    localStorage.setItem("id", user.id);
    localStorage.setItem("username", user.username);
    localStorage.setItem("email", user.email);
    localStorage.setItem("baseRole", user.baseRole);
    localStorage.setItem("realName", user.realName);
    localStorage.setItem("createdAt", user.createdAt);
    localStorage.setItem("roles", JSON.stringify(user.roles));

      console.log("User logged in successfully:", userPayload);
    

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
    return { user: userPayload, destination };
  } catch (err) {
    return { error: err.message };
  }
};
