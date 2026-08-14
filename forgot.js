import { auth } from "./firebase-config.js";

import {
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

const forgotForm = document.getElementById("forgotForm");

forgotForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const email = document.getElementById("email").value.trim();

    if (!email) {
        alert("Please enter your email.");
        return;
    }

    try {

        await sendPasswordResetEmail(auth, email);

        alert("Password reset link sent successfully.");

        window.location.href = "index.html";

    } catch (error) {

        switch (error.code) {

            case "auth/user-not-found":
                alert("No account found with this email.");
                break;

            case "auth/invalid-email":
                alert("Invalid email address.");
                break;

            default:
                alert(error.message);

        }

        console.error(error);

    }

});