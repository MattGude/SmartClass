/**
 * Safe localStorage access utility
 * Prevents errors when localStorage is not available (e.g., during build time)
 */

export const getLocalStorage = () => {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
};

export const getItem = (key, defaultValue = null) => {
  const localStorage = getLocalStorage();
  if (localStorage) {
    return localStorage.getItem(key) || defaultValue;
  }
  return defaultValue;
};

export const setItem = (key, value) => {
  const localStorage = getLocalStorage();
  if (localStorage) {
    localStorage.setItem(key, value);
  }
};

export const removeItem = (key) => {
  const localStorage = getLocalStorage();
  if (localStorage) {
    localStorage.removeItem(key);
  }
};

export const clear = () => {
  const localStorage = getLocalStorage();
  if (localStorage) {
    localStorage.clear();
  }
};
