// ================================
// AuthFlow Pro - Authentication
// ================================

import { auth } from "./firebase-config.js";

import {
    signInWithEmailAndPassword,
    signInWithPopup,
    GoogleAuthProvider,
    createUserWithEmailAndPassword,
    updateProfile,
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";


// ================================
// Login
// ================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        try {

            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            window.location.href = "dashboard.html";

        } catch (error) {

            console.error(error);

            alert(error.message);

        }

    });

}


// ================================
// Google Login
// ================================

const googleBtn = document.getElementById("googleBtn");

if (googleBtn) {

    googleBtn.addEventListener("click", async () => {

        googleBtn.disabled = true;

        try {

            const provider = new GoogleAuthProvider();

            await signInWithPopup(auth, provider);

            window.location.href = "dashboard.html";

        } catch (error) {

            console.error("Google Login Error:", error);

            if (error.code !== "auth/cancelled-popup-request") {
                alert("Google Login Failed: " + error.message);
            }

        } finally {

            googleBtn.disabled = false;

        }

    });

}

// ================================
// Register
// ================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const name =
            document.getElementById("name").value.trim();

        const email =
            document.getElementById("email").value.trim();

        const password =
            document.getElementById("password").value;

        try {

            const userCredential =
                await createUserWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

            await updateProfile(
                userCredential.user,
                {
                    displayName: name
                }
            );

            window.location.href = "dashboard.html";

        } catch (error) {

            console.error(error);

            alert(error.message);

        }

    });

}


// ================================
// Forgot Password
// ================================

const forgotForm = document.getElementById("forgotForm");

if (forgotForm) {

    forgotForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const email =
            document.getElementById("email").value.trim();

        try {

            await sendPasswordResetEmail(
                auth,
                email
            );

            alert(
                "Password reset email sent successfully."
            );

        } catch (error) {

            console.error(error);

            alert(error.message);

        }

    });

}