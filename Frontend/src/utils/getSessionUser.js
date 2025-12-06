import { apiFetch } from "./apiFetch";

export const getSessionUser = async () => {
  try {
    const response = await apiFetch("/api/auth/me");
    if (!response.ok) {
      return null;
    }
    const user = await response.json();
    return user;
  } catch (error) {
    return null;
  }
};
