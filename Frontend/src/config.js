/*
When running frontend/backend on localmachine use localhost:8080 for url
When running frontend/backend on server use sddec25-10.ece.iastate.edu:8080 for url
*/
//export const BACKEND_URL =  "http://sddec25-10.ece.iastate.edu:8080"
//export const BACKEND_URL = "http://localhost:8080"
// export default { BACKEND_URL }; // <- this exports an object
//export const BACKEND_WS = "ws://localhost:8080";                        // runing on local machine
//export const BACKEND_WS = "ws://sddec25-10.ece.iastate.edu:8080";    // running on server
const isProduction = process.env.NODE_ENV === 'production' ||
    window.location.hostname === 'sddec25-10.ece.iastate.edu';

export const BACKEND_WS = isProduction
    ? "wss://sddec25-10.ece.iastate.edu/live-class"
    : "wss://localhost:8080";
export const BACKEND_URL = isProduction
    ? "https://sddec25-10.ece.iastate.edu"
    : "https://localhost:8080";