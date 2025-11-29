import { getItem } from "./localStorage";

export const getUserFromLocalStorage = () => {
  const userStr = getItem("user");
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};
