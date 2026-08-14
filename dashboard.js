// ================================
// AuthFlow Pro Dashboard
// Student Management System
// Version 2.0
// ================================

import { auth, db } from "./firebase-config.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import {
    collection,
    addDoc,
    getDocs,
    getDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    where,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";


// ================================
// DOM Elements
// ================================

//HEAD
const HEAD_EMAIL = "testtest14147896523@gmail.com";

// Navbar
const logoutBtn = document.getElementById("logoutBtn");
const themeBtn = document.getElementById("themeBtn");

// Profile
const userName = document.getElementById("userName");
const userEmail = document.getElementById("userEmail");

// Dashboard Cards
const totalStudents = document.getElementById("totalStudents");
const maleCount = document.getElementById("maleCount");
const femaleCount = document.getElementById("femaleCount");
const otherCount = document.getElementById("otherCount");

// Student Form
const studentForm = document.getElementById("studentForm");

const studentNameInput = document.getElementById("studentName");
const studentEmailInput = document.getElementById("studentEmail");
const studentMobileInput = document.getElementById("studentMobile");
const studentCourse = document.getElementById("studentCourse");
const studentDOB = document.getElementById("studentDOB");
const studentGender = document.getElementById("studentGender");
const studentAddress = document.getElementById("studentAddress");

const studentPhoto = document.getElementById("studentPhoto");
const previewImage = document.getElementById("previewImage");

const saveBtn = document.getElementById("saveBtn");

// Search
const searchInput = document.getElementById("searchInput");

// Student List
const studentsContainer = document.getElementById("studentsContainer");

// Export Buttons
const pdfBtn = document.getElementById("pdfBtn");
const excelBtn = document.getElementById("excelBtn");

// Modal
const deleteModal = document.getElementById("deleteModal");
const confirmDelete = document.getElementById("confirmDelete");
const cancelDelete = document.getElementById("cancelDelete");

// Toast
const toast = document.getElementById("toast");

// Chart
const chartCanvas = document.getElementById("studentChart");
// ================================
// Variables
// ================================

let currentUser = null;
let editStudentId = null;
let deleteStudentId = null;
let studentChart = null;

// ================================
// Authentication
// ================================

onAuthStateChanged(auth, (user) => {

    if (!user) {

        window.location.href = "index.html";
        return;

    }

    currentUser = user;

    userName.textContent = user.displayName || "Student";
    userEmail.textContent = user.email;

    loadStudents();

});
// ================================
// Logout
// ================================

logoutBtn.addEventListener("click", async () => {

    try {

        await signOut(auth);

        window.location.href = "index.html";

    } catch (error) {

        alert(error.message);

    }

});
// ================================
// Dark Mode
// ================================

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {

        themeBtn.textContent = "☀️ Light Mode";

    } else {

        themeBtn.textContent = "🌙 Dark Mode";

    }

});
// ================================
// Photo Preview
// ================================

studentPhoto.addEventListener("change", () => {

    const file = studentPhoto.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function () {

        previewImage.src = reader.result;

    };

    reader.readAsDataURL(file);

});
function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}
// ================================
// Save Student (Add / Update)
// ================================

studentForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";

    try {

        let photoURL = "";

        // Convert Image to Base64
        if (studentPhoto.files.length > 0) {

            photoURL = await new Promise((resolve) => {

                const reader = new FileReader();

                reader.onload = () => resolve(reader.result);

                reader.readAsDataURL(studentPhoto.files[0]);

            });

        } else {

            photoURL = previewImage.src;

        }

        const studentData = {

            uid: currentUser.uid,

            studentName: studentNameInput.value.trim(),

            studentEmail: studentEmailInput.value.trim(),

            studentMobile: studentMobileInput.value.trim(),

            studentCourse: studentCourse.value,

            studentDOB: studentDOB.value,

            studentGender: studentGender.value,

            studentAddress: studentAddress.value.trim(),

            studentPhoto: photoURL

        };
if (editStudentId) {

    await updateDoc(
        doc(db, "students", editStudentId),
        studentData
    );

showToast("Student Updated Successfully");
}
 else {

    studentData.createdAt = serverTimestamp();

    await addDoc(
        collection(db, "students"),
        studentData
    );

showToast("Student Saved Successfully");
}

studentForm.reset();

previewImage.src =
    "https://via.placeholder.com/120";

editStudentId = null;

saveBtn.textContent =
    "💾 Save Student";

await loadStudents();

        studentForm.reset();

        previewImage.src = "https://via.placeholder.com/120";

        loadStudents();

    } catch (error) {

        alert(error.message);

    } 
    finally {

    saveBtn.disabled = false;

    if (editStudentId) {
        saveBtn.textContent = "✏ Update Student";
    } else {
        saveBtn.textContent = "💾 Save Student";
    }



    }

});
// ================================
// Load Students
// ================================

async function loadStudents() {

    studentsContainer.innerHTML = "";

    let q;

if (currentUser.email === HEAD_EMAIL) {

    // Head ko sabhi students dikhe ge
    q = query(
        collection(db, "students")
    );

} else {

    // Normal student ko sirf apna data dikhega
    q = query(
        collection(db, "students"),
        where("uid", "==", currentUser.uid)
    );

}

    const querySnapshot = await getDocs(q);

    let male = 0;
    let female = 0;
    let other = 0;

    totalStudents.textContent = querySnapshot.size;

    querySnapshot.forEach((item) => {

        const student = item.data();
        const isHead = currentUser.email === HEAD_EMAIL;

        // Gender Count
        const gender = (student.studentGender || "").trim().toLowerCase();

        if (gender === "male") {

            male++;

        } else if (gender === "female") {

            female++;

        } else {

            other++;

        }

        studentsContainer.innerHTML += `

        <div class="student-card">

            <img
                src="${student.studentPhoto || 'https://via.placeholder.com/100'}"
                class="student-photo">

            <h3>${student.studentName}</h3>

            <p><b>Email :</b> ${student.studentEmail}</p>

            <p><b>Mobile :</b> ${student.studentMobile}</p>

            <p><b>Course :</b> ${student.studentCourse}</p>

            <p><b>DOB :</b> ${student.studentDOB}</p>

            <p><b>Gender :</b> ${student.studentGender}</p>

            <p><b>Address :</b> ${student.studentAddress}</p>

           <div class="student-actions">

    <button
        class="edit-btn"
        data-id="${item.id}">

        ✏ Edit

    </button>

    ${isHead ? `
        <button
            class="delete-btn"
            data-id="${item.id}">

            🗑 Delete

        </button>
    ` : ""}

</div>

        `;
    });
    

    // Dashboard Count
    maleCount.textContent = male;
    femaleCount.textContent = female;
    otherCount.textContent = other;

    // Chartfunction drawChart(male, female, other) {

    if (!chartCanvas) return;

    if (studentChart) {
        studentChart.destroy();
    }

    studentChart = new Chart(chartCanvas, {

        type: "doughnut",

        data: {
            labels: ["Male", "Female", "Other"],

            datasets: [{
                data: [male, female, other]
            }]
        },

        options: {
            responsive: true,

            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }

    });


}
// ================================
// Edit & Delete Student
// ================================

studentsContainer.addEventListener("click", async (e) => {

    const button = e.target.closest("button");

    if (!button) return;

    const id = button.dataset.id;

    if (!id) return;


    // ================================
    // EDIT
    // ================================

    if (button.classList.contains("edit-btn")) {

        try {

            const studentDoc = await getDoc(
                doc(db, "students", id)
            );

            if (!studentDoc.exists()) {

                alert("Student not found.");

                return;
            }

            const student = studentDoc.data();

            editStudentId = id;

            studentNameInput.value =
                student.studentName || "";

            studentEmailInput.value =
                student.studentEmail || "";

            studentMobileInput.value =
                student.studentMobile || "";

            studentCourse.value =
                student.studentCourse || "";

            studentDOB.value =
                student.studentDOB || "";

            studentGender.value =
                student.studentGender || "";

            studentAddress.value =
                student.studentAddress || "";

            previewImage.src =
                student.studentPhoto ||
                "https://via.placeholder.com/120";

            saveBtn.textContent =
                "✏ Update Student";

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        } catch (error) {

            console.error(error);

            alert(error.message);

        }

        return;
    }


    // ================================
    // DELETE
    // ================================

    if (button.classList.contains("delete-btn")) {

        // Student delete nahi kar sakta
        if (currentUser.email !== HEAD_EMAIL) {

            return;
        }

        deleteStudentId = id;

        deleteModal.style.display = "flex";

    }

});
// ================================
// Delete Student
// ================================

cancelDelete.addEventListener("click", () => {

    deleteModal.style.display = "none";

    deleteStudentId = null;

});

confirmDelete.addEventListener("click", async () => {

    try {

        await deleteDoc(
            doc(db, "students", deleteStudentId)
        );

        deleteModal.style.display = "none";

        deleteStudentId = null;

        loadStudents();

    } catch (error) {

        alert(error.message);

    }

});
// ================================
// Search Student
// ================================

searchInput.addEventListener("keyup", () => {

    const value = searchInput.value.toLowerCase();

    const cards = document.querySelectorAll(".student-card");

    cards.forEach((card) => {

        const text = card.innerText.toLowerCase();

        if (text.includes(value)) {

            card.style.display = "block";

        } else {

            card.style.display = "none";

        }

    });

});
// ================================
// Export Students to PDF
// ================================

pdfBtn.addEventListener("click", () => {

    if (!currentUser) {
        alert("Please login first.");
        return;
    }

    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF();

    pdf.setFontSize(18);
    pdf.text("AuthFlow Pro - Student List", 20, 20);

    pdf.setFontSize(10);
    pdf.text(`Total Students: ${totalStudents.textContent}`, 20, 30);

    let y = 45;

    const cards = document.querySelectorAll(".student-card");

    if (cards.length === 0) {

        pdf.text("No students found.", 20, y);

    } else {

        cards.forEach((card, index) => {

            const name = card.querySelector("h3")?.textContent || "";
            const paragraphs = card.querySelectorAll("p");

            pdf.setFontSize(12);
            pdf.text(`${index + 1}. ${name}`, 20, y);

            y += 7;

            paragraphs.forEach((p) => {

                const text = p.textContent.trim();

                pdf.setFontSize(9);

                const lines = pdf.splitTextToSize(text, 170);

                pdf.text(lines, 25, y);

                y += lines.length * 5;

            });

            y += 5;

            if (y > 270) {

                pdf.addPage();

                y = 20;

            }

        });

    }

    pdf.save("AuthFlow-Pro-Students.pdf");

});
// ================================
// Export Students to Excel
// ================================

excelBtn.addEventListener("click", () => {

    if (!currentUser) {
        alert("Please login first.");
        return;
    }

    const cards = document.querySelectorAll(".student-card");

    if (cards.length === 0) {
        alert("No students available to export.");
        return;
    }

    const students = [];

    cards.forEach((card) => {

        const name =
            card.querySelector("h3")?.textContent.trim() || "";

        const paragraphs =
            card.querySelectorAll("p");

        const data = {
            Name: name,
            Email: "",
            Mobile: "",
            Course: "",
            DOB: "",
            Gender: "",
            Address: ""
        };

        paragraphs.forEach((p) => {

            const text = p.textContent.trim();

            if (text.startsWith("Email")) {
                data.Email = text.replace("Email :", "").trim();
            }

            else if (text.startsWith("Mobile")) {
                data.Mobile = text.replace("Mobile :", "").trim();
            }

            else if (text.startsWith("Course")) {
                data.Course = text.replace("Course :", "").trim();
            }

            else if (text.startsWith("DOB")) {
                data.DOB = text.replace("DOB :", "").trim();
            }

            else if (text.startsWith("Gender")) {
                data.Gender = text.replace("Gender :", "").trim();
            }

            else if (text.startsWith("Address")) {
                data.Address = text.replace("Address :", "").trim();
            }

        });

        students.push(data);

    });

    const worksheet =
        XLSX.utils.json_to_sheet(students);

    const workbook =
        XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Students"
    );

    XLSX.writeFile(
        workbook,
        "AuthFlow-Pro-Students.xlsx"
    );

});