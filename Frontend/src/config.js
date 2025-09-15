/*
When running frontend/backend on localmachine use localhost:8080 for url
When running frontend/backend on server use sddec25-10.ece.iastate.edu:8080 for url
*/
export const BACKEND_URL =
    process.env.NODE_ENV === "development"
        ? "http://localhost:8080"
        : "/api";

export const BACKEND_WS =
    process.env.NODE_ENV === "development"
        ? "ws://localhost:8080"
        : "wss://sddec25-10.ece.iastate.edu/api";
// export const BACKEND_URL =  "http://sddec25-10.ece.iastate.edu:8080"
// // export const BACKEND_URL = "http://localhost:8080"
// // export default { BACKEND_URL }; // <- this exports an object
// // export const BACKEND_WS = "ws://localhost:8080";                        // runing on local machine
// export const BACKEND_WS = "ws://sddec25-10.ece.iastate.edu:8080";    // running on server