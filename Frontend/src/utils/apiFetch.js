import { BACKEND_URL } from "../config";

function getCookie(name) {
    return document.cookie
        .split("; ")
        .find((c) => c.startsWith(name + "="))
        ?.split("=")[1];
}


export async function apiFetch(path, options = {}) {
    const opts = {
        mode: "cors",
        credentials: "include",
        ...options,
    };
    const method = (opts.mode || "GET").toUpperCase();
    if(method !== "GET" && method != "HEAD") {
        const xsrf = getCookie("XSRF-TOKEN");
        opts.headers = {
            ...(opts.headers || {}),
            "X-XSRF-TOKEN": xsrf || "",
        };
    }
    const res = await fetch(BACKEND_URL + path, opts);
    return res;
}
