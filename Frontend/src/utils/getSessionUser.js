import { apiFetch } from "./apiFetch";

export const getSessionUser = async () => {
  try {
    const response = await apiFetch("/api/auth/me");
    if (!response.ok) {
      console.warn("No active session found.");
      return null;
    }
    const user = await response.json();
    console.log("Active session:", user);
    return user;
  } catch (error) {
    console.error("Error fetching session user:", error);
    return null;
  }
};
