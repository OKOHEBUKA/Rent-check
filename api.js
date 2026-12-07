// api.js - talks to the RentCheck backend
// Load this file BEFORE your page script in every HTML page.

const BASE_URL = "http://localhost:5000/api"; // confirm the port in the backend .env

// path   : the endpoint, e.g. "/auth/login"
// method : "GET", "POST", "PATCH", etc.
// body   : an object to send as JSON (optional)
async function api(path, method = "GET", body = null) {
    const token = localStorage.getItem("token");

    const options = {
        method: method,
        headers: { "Content-Type": "application/json" }
    };

    // Protected routes need the token in the Authorization header
    if (token) options.headers.Authorization = "Bearer " + token;
    if (body) options.body = JSON.stringify(body);

    let res;
    try {
        res = await fetch(BASE_URL + path, options);
    } catch (err) {
        throw new Error("Cannot reach the server. Check that the backend is running.");
    }

    let result = {};
    try {
        result = await res.json();
    } catch (err) {
        // response was not JSON, keep result empty
    }

    if (!res.ok) {
        // The backend sends errors as { message } or { error }
        const message = result.message || result.error || "Something went wrong";

        // Bad or expired token: clear it and go back to the login page
        if (res.status === 401 && message.toLowerCase().includes("token")) {
            localStorage.removeItem("token");
            window.location.href = "index.html";
        }

        const error = new Error(message);
        error.status = res.status; // lets pages check for 409, 403, etc.
        throw error;
    }

    return result.data;
}
