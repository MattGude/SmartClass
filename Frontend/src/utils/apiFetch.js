import { BACKEND_URL } from "../config";

const isMutating = (m) => !["GET","HEAD"].includes((m || "GET").toUpperCase());
const isAbsolute = (u) => /^https?:\/\//i.test(u);

function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
}

export async function apiFetch(path, options = {}) {
    // Silencing repeated /api/auth/me calls before cookies exist
    if (path.includes("/api/auth/me")) {
        const hasSession = getCookie("JSESSIONID");  // or SPRING_SESSION, whichever your backend uses

        // If the session cookie is NOT present, skip hitting backend entirely
        if (!hasSession) {
            return new Response(
                JSON.stringify({ loggedIn: false, pendingSession: true }),
                { status: 200, headers: { "Content-Type": "application/json" } }
            );
        }
    }

    const url = isAbsolute(path) ? path : `${BACKEND_URL}${path}`;
    const method = (options.method || "GET").toUpperCase();
    const opts = {
        mode: "cors",
        credentials: "include",
        ...options,
        method,
    };

    // Only add CSRF token if it exists (for mutating requests)
    if (isMutating(method)) {
        const csrfToken = getCookie("XSRF-TOKEN");
        if (csrfToken) {
            opts.headers = {
                ...(opts.headers || {}),
                "X-XSRF-TOKEN": csrfToken,
            };
        }
    }

    try {
        const response = await fetch(url, opts);
        return response;
    } catch (error) {
        throw error;
    }
}

export async function apiFetchJson(path, options = {}) {
    const response = await apiFetch(path, options);

    if (!response.ok) {
        const errorText = await response.text();
        let errorMessage;
        try {
            const errorData = JSON.parse(errorText);
            errorMessage = errorData.message || `HTTP ${response.status}`;
        } catch {
            errorMessage = `HTTP ${response.status} : ${response.statusText}`;
        }
        throw new Error(errorMessage);
    }
    return response.json();
}