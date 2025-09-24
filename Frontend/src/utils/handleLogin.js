import { useNavigate } from "react-router-dom";
import { BACKEND_URL } from "../config";
import { apiFetch } from "./apiFetch";

export const loginUser = async (email, password) => {
  try {
    console.log(JSON.stringify({ email, password }));
    const response = await fetch(BACKEND_URL + "/api/auth/login", {
      mode: "cors",
      credentials: "include",
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const contentType = response.headers.get("content-type");
    const isJson = contentType && contentType.includes("application/json");
    const data = isJson ? await response.json() : { message: await response.text() };

    if (!response.ok) throw new Error(data.message || "Login failed");


    const user = data.user;

    // Store user data in localStorage
    localStorage.setItem("id", user.id);
    localStorage.setItem("username", user.username);
    localStorage.setItem("email", user.email);
    localStorage.setItem("baseRole", user.baseRole);
    localStorage.setItem("realName", user.realName);
    localStorage.setItem("createdAt", user.createdAt);
    localStorage.setItem("roles", JSON.stringify(user.roles));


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

   
    // Store full user object for navbar
      localStorage.setItem("user", JSON.stringify(userPayload));
      console.log("Saved full user object:", userPayload);
    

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
