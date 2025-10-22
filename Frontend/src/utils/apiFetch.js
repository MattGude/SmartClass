import { BACKEND_URL } from "../config";

const isMutating = (m) => !["GET","HEAD"].includes((m || "GET").toUpperCase());
const isAbsolute = (u) => /^https?:\/\//i.test(u);


function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
}

let csrfPrimePromise = null;
async function ensureCsrfToken() {
    if (getCookie("XSRF-TOKEN")) return;

    if (!csrfPrimePromise) {
        csrfPrimePromise = fetch(`${BACKEND_URL}/api/auth/me`, {
            method: "GET",
            mode: "cors",
            credentials: "include",
        })
            .then(() => {
                csrfPrimePromise = null;
            })
            .catch((error) => {
            console.warn("CSRF token priming failed", error);
            csrfPrimePromise = null;
        });
    }
    await csrfPrimePromise;
}
export async function apiFetch(path, options = {}) {
    const url = isAbsolute(path) ? path : `${BACKEND_URL}${path}`;
    const method = (options.method || "GET").toUpperCase();
    const opts = {
        mode: "cors",
        credentials: "include",
        ...options,
        method,
    };

    // Always make sure CSRF cookie exists
    await ensureCsrfToken();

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
        console.error("API fetch error: ", error);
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
