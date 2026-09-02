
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
    setDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    where,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";


// ================================
// HEAD / OWNER
// ================================

const HEAD_EMAIL = "testtest14147896523@gmail.com";


// ================================
// DOM ELEMENTS
// ================================

// Navbar
const logoutBtn = document.getElementById("logoutBtn");
const themeBtn = document.getElementById("themeBtn");

// Profile
const userName = document.getElementById("userName");
const userEmail = document.getElementById("userEmail");

// Dashboard Counts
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

// Export
const pdfBtn = document.getElementById("pdfBtn");
const excelBtn = document.getElementById("excelBtn");

// Delete Modal
const deleteModal = document.getElementById("deleteModal");
const confirmDelete = document.getElementById("confirmDelete");
const cancelDelete = document.getElementById("cancelDelete");

// Toast
const toast = document.getElementById("toast");

// Chart
const chartCanvas = document.getElementById("studentChart");


// ================================
// VARIABLES
// ================================

let currentUser = null;
let editStudentId = null;
let deleteStudentId = null;
let studentChart = null;


// ================================
// ROLE CHECK
// ================================

function isHead() {
    return currentUser &&
        currentUser.email === HEAD_EMAIL;
}


// ================================
// AUTHENTICATION
// ================================

onAuthStateChanged(auth, async (user) => {

    if (!user) {
        window.location.href = "index.html";
        return;
    }

    currentUser = user;

    // Profile
    if (userName) {
        userName.textContent =
            user.displayName || "Student";
    }

    if (userEmail) {
        userEmail.textContent =
            user.email || "";
    }

    // Load dashboard
    await setupDashboard();

});


// ================================
// SETUP DASHBOARD
// ================================

async function setupDashboard() {

    if (!currentUser) return;

    if (isHead()) {

        // ============================
        // HEAD / OWNER
        // ============================

        enableHeadFeatures();

        await loadStudents();

    } else {

        // ============================
        // STUDENT
        // ============================

        disableStudentFeatures();
        if (analyticsCard) {
    analyticsCard.style.display = "none";
}

        await loadStudents();

    }

}


// ================================
// HEAD FEATURES
// ================================

function enableHeadFeatures() {

    // Show owner elements if they exist

    if (totalStudents) {
        totalStudents.parentElement.style.display = "";
    }

    if (maleCount) {
        maleCount.parentElement.style.display = "";
    }

    if (femaleCount) {
        femaleCount.parentElement.style.display = "";
    }

    if (otherCount) {
        otherCount.parentElement.style.display = "";
    }

    if (searchInput) {
        searchInput.parentElement.style.display = "";
    }

    if (pdfBtn) {
        pdfBtn.style.display = "";
    }

    if (excelBtn) {
        excelBtn.style.display = "";
    }

    if (chartCanvas) {

        const chartParent =
            chartCanvas.closest(
                ".chart-container, .analytics-card, .chart-card"
            );

        if (chartParent) {
            chartParent.style.display = "";
        }
    }

}


// ================================
// STUDENT FEATURES
// ================================

function disableStudentFeatures() {

    // Hide counts

    if (totalStudents) {
        totalStudents.parentElement.style.display = "none";
    }

    if (maleCount) {
        maleCount.parentElement.style.display = "none";
    }

    if (femaleCount) {
        femaleCount.parentElement.style.display = "none";
    }

    if (otherCount) {
        otherCount.parentElement.style.display = "none";
    }


    // Hide Search

    if (searchInput) {
        searchInput.value = "";
        searchInput.parentElement.style.display = "none";
    }


    // Hide Export buttons

    if (pdfBtn) {
        pdfBtn.style.display = "none";
    }

    if (excelBtn) {
        excelBtn.style.display = "none";
    }


    // Hide Analytics / Chart

    if (chartCanvas) {

        const chartParent =
            chartCanvas.closest(
                ".chart-container, .analytics-card, .chart-card"
            );

        if (chartParent) {
            chartParent.style.display = "none";
        } else {
            chartCanvas.style.display = "none";
        }
    }

}


// ================================
// LOGOUT
// ================================

if (logoutBtn) {

    logoutBtn.addEventListener("click", async () => {

        try {

            await signOut(auth);

            window.location.href = "index.html";

        } catch (error) {

            console.error(error);

            alert(error.message);

        }

    });

}


// ================================
// DARK MODE
// ================================

if (themeBtn) {

    themeBtn.addEventListener("click", () => {

        document.body.classList.toggle("dark");

        if (document.body.classList.contains("dark")) {

            themeBtn.textContent = "☀️ Light Mode";

        } else {

            themeBtn.textContent = "🌙 Dark Mode";

        }

    });

}


// ================================
// PHOTO PREVIEW
// ================================

if (studentPhoto) {

    studentPhoto.addEventListener("change", () => {

        const file = studentPhoto.files[0];

        if (!file) return;

        const reader = new FileReader();

        reader.onload = function () {

            if (previewImage) {
                previewImage.src = reader.result;
            }

        };

        reader.readAsDataURL(file);

    });

}


// ================================
// TOAST
// ================================

function showToast(message) {

    if (!toast) return;

    toast.textContent = message;

    toast.classList.add("show");

    setTimeout(() => {

        toast.classList.remove("show");

    }, 3000);

}


// ================================
// SAVE / UPDATE STUDENT
// ================================

if (studentForm) {

    studentForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        if (!currentUser) return;

        if (saveBtn) {
            saveBtn.disabled = true;
            saveBtn.textContent = "Saving...";
        }

        try {

            let photoURL = "";

            // ============================
            // IMAGE TO BASE64
            // ============================

            if (
                studentPhoto &&
                studentPhoto.files &&
                studentPhoto.files.length > 0
            ) {

                photoURL = await new Promise((resolve) => {

                    const reader = new FileReader();

                    reader.onload = () => {
                        resolve(reader.result);
                    };

                    reader.readAsDataURL(
                        studentPhoto.files[0]
                    );

                });

            } else {

                photoURL =
                    previewImage?.src || "";

            }


            // ============================
            // STUDENT DATA
            // ============================

            const studentData = {

                uid: currentUser.uid,

                studentName:
                    studentNameInput?.value.trim() || "",

                studentEmail:
                    studentEmailInput?.value.trim() || "",

                studentMobile:
                    studentMobileInput?.value.trim() || "",

                studentCourse:
                    studentCourse?.value || "",

                studentDOB:
                    studentDOB?.value || "",

                studentGender:
                    studentGender?.value || "",

                studentAddress:
                    studentAddress?.value.trim() || "",

                studentPhoto:
                    photoURL || ""

            };


            // ============================
            // HEAD
            // ============================

            if (isHead()) {

                if (editStudentId) {

                    // Update existing student

                    await updateDoc(
                        doc(
                            db,
                            "students",
                            editStudentId
                        ),
                        studentData
                    );

                    showToast(
                        "Student Updated Successfully"
                    );

               } else {

    await setDoc(
        doc(db, "students", currentUser.uid),
        {
            ...studentData,
            uid: currentUser.uid,
            createdAt: serverTimestamp()
        }
    );


                    showToast(
                        "Student Saved Successfully"
                    );

                }

            }

            // ============================
            // STUDENT
            // ============================

            else {

    const studentRef = doc(
        db,
        "students",
        currentUser.uid
    );

    await setDoc(
        studentRef,
        {
            ...studentData,
            uid: currentUser.uid,
            createdAt: serverTimestamp()
        },
        {
            merge: true
        }
    );

    editStudentId = currentUser.uid;

    showToast(
        "Profile Saved Successfully"
    );
}


            // ============================
            // RESET
            // ============================

            if (studentForm) {
                studentForm.reset();
            }

            if (previewImage) {

                previewImage.src =
                    "https://via.placeholder.com/120";

            }

            if (isHead()) {

                editStudentId = null;

            } else {

                /*
                 * Student remains connected
                 * to their own UID profile.
                 */

                editStudentId =
                    currentUser.uid;

            }


            if (saveBtn) {

                if (isHead()) {

                    saveBtn.textContent =
                        "💾 Save Student";

                } else {

                    saveBtn.textContent =
                        "✏ Update Profile";

                }

            }


            await loadStudents();


        } catch (error) {

            console.error(
                "Save Student Error:",
                error
            );

            alert(error.message);


        } finally {

            if (saveBtn) {

                saveBtn.disabled = false;

                if (isHead()) {

                    saveBtn.textContent =
                        editStudentId
                            ? "✏ Update Student"
                            : "💾 Save Student";

                } else {

                    saveBtn.textContent =
                        "✏ Update Profile";

                }

            }

        }

    });

}


// ================================
// LOAD STUDENTS
// ================================

async function loadStudents() {

    if (!currentUser || !studentsContainer) {
        return;
    }


    studentsContainer.innerHTML = "";


    try {

        let q;


        // ============================
        // HEAD
        // ============================

        if (isHead()) {

            q = query(
                collection(
                    db,
                    "students"
                )
            );

        }

        // ============================
        // STUDENT
        // ============================

        else {

            q = query(
                collection(
                    db,
                    "students"
                ),
                where(
                    "uid",
                    "==",
                    currentUser.uid
                )
            );

        }


        const querySnapshot =
            await getDocs(q);


        // ============================
        // NO DATA
        // ============================

        if (querySnapshot.empty) {

            if (isHead()) {

                studentsContainer.innerHTML = `
                    <div class="empty-state">
                        <h3>No Students Found</h3>
                        <p>Add a student to get started.</p>
                    </div>
                `;

            } else {

                studentsContainer.innerHTML = `
                    <div class="empty-state">
                        <h3>Profile Not Created</h3>
                        <p>Please fill your profile above.</p>
                    </div>
                `;

            }


            // Owner counts

            if (isHead()) {

                if (totalStudents) {
                    totalStudents.textContent = "0";
                }

                if (maleCount) {
                    maleCount.textContent = "0";
                }

                if (femaleCount) {
                    femaleCount.textContent = "0";
                }

                if (otherCount) {
                    otherCount.textContent = "0";
                }

                drawChart(0, 0, 0);

            }

            return;

        }


        // ============================
        // OWNER COUNTS
        // ============================

        let male = 0;
        let female = 0;
        let other = 0;


        if (isHead()) {

            if (totalStudents) {
                totalStudents.textContent =
                    querySnapshot.size;
            }

        }


        // ============================
        // RENDER
        // ============================

        querySnapshot.forEach((item) => {

            const student =
                item.data();

            const studentIsHead =
                isHead();


            // Gender Count - OWNER ONLY

            if (studentIsHead) {

                const gender =
                    (
                        student.studentGender || ""
                    )
                        .trim()
                        .toLowerCase();


                if (gender === "male") {

                    male++;

                } else if (gender === "female") {

                    female++;

                } else {

                    other++;

                }

            }


            // ============================
            // STUDENT CARD
            // ============================

            studentsContainer.innerHTML += `

                <div
                    class="student-card"
                    data-student-id="${item.id}"
                >

                    <img
                        src="${student.studentPhoto ||
                "https://via.placeholder.com/100"
                }"
                        class="student-photo"
                    >

                    <h3>
                        ${student.studentName ||
                "No Name"
                }
                    </h3>

                    <p>
                        <b>Email :</b>
                        ${student.studentEmail || ""
                }
                    </p>

                    <p>
                        <b>Mobile :</b>
                        ${student.studentMobile || ""
                }
                    </p>

                    <p>
                        <b>Course :</b>
                        ${student.studentCourse || ""
                }
                    </p>

                    <p>
                        <b>DOB :</b>
                        ${student.studentDOB || ""
                }
                    </p>

                    <p>
                        <b>Gender :</b>
                        ${student.studentGender || ""
                }
                    </p>

                    <p>
                        <b>Address :</b>
                        ${student.studentAddress || ""
                }
                    </p>

                    <div class="student-actions">

                        <button
                            type="button"
                            class="edit-btn"
                            data-id="${item.id}"
                        >
                            ✏ Edit
                        </button>

                        ${studentIsHead
                    ? `
                                    <button
                                        type="button"
                                        class="delete-btn"
                                        data-id="${item.id}"
                                    >
                                        🗑 Delete
                                    </button>
                                  `
                    : ""
                }

                    </div>

                </div>

            `;

        });


        // ============================
        // OWNER ANALYTICS
        // ============================

        if (isHead()) {

            if (maleCount) {
                maleCount.textContent = male;
            }

            if (femaleCount) {
                femaleCount.textContent =
                    female;
            }

            if (otherCount) {
                otherCount.textContent =
                    other;
            }

            drawChart(
                male,
                female,
                other
            );

        }

    } catch (error) {

        console.error(
            "Load Students Error:",
            error
        );

        studentsContainer.innerHTML = `
            <div class="empty-state">
                <h3>Unable to Load Data</h3>
                <p>${error.message}</p>
            </div>
        `;

    }

}


// ================================
// EDIT & DELETE
// ================================

if (studentsContainer) {

    studentsContainer.addEventListener(
        "click",
        async (e) => {

            const button =
                e.target.closest("button");

            if (!button) return;


            const id =
                button.dataset.id;

            if (!id) return;


            // ============================
            // EDIT
            // ============================

            if (
                button.classList.contains(
                    "edit-btn"
                )
            ) {

                try {

                    const studentDoc =
                        await getDoc(
                            doc(
                                db,
                                "students",
                                id
                            )
                        );


                    if (!studentDoc.exists()) {

                        alert(
                            "Student not found."
                        );

                        return;

                    }


                    const student =
                        studentDoc.data();


                    // Student can edit ONLY own profile

                    if (
                        !isHead() &&
                        student.uid !==
                        currentUser.uid
                    ) {

                        alert(
                            "You can only edit your own profile."
                        );

                        return;

                    }


                    editStudentId = id;


                    if (studentNameInput) {
                        studentNameInput.value =
                            student.studentName || "";
                    }

                    if (studentEmailInput) {
                        studentEmailInput.value =
                            student.studentEmail || "";
                    }

                    if (studentMobileInput) {
                        studentMobileInput.value =
                            student.studentMobile || "";
                    }

                    if (studentCourse) {
                        studentCourse.value =
                            student.studentCourse || "";
                    }

                    if (studentDOB) {
                        studentDOB.value =
                            student.studentDOB || "";
                    }

                    if (studentGender) {
                        studentGender.value =
                            student.studentGender || "";
                    }

                    if (studentAddress) {
                        studentAddress.value =
                            student.studentAddress || "";
                    }

                    if (previewImage) {

                        previewImage.src =
                            student.studentPhoto ||
                            "https://via.placeholder.com/120";

                    }


                    if (saveBtn) {

                        saveBtn.textContent =
                            isHead()
                                ? "✏ Update Student"
                                : "✏ Update Profile";

                    }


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


            // ============================
            // DELETE
            // ============================

            if (
                button.classList.contains(
                    "delete-btn"
                )
            ) {

                // Student cannot delete

                if (!isHead()) {
                    return;
                }


                deleteStudentId = id;


                if (deleteModal) {

                    deleteModal.style.display =
                        "flex";

                }

            }

        }
    );

}


// ================================
// DELETE CONFIRM
// ================================

if (cancelDelete) {

    cancelDelete.addEventListener(
        "click",
        () => {

            if (deleteModal) {

                deleteModal.style.display =
                    "none";

            }

            deleteStudentId = null;

        }
    );

}


if (confirmDelete) {

    confirmDelete.addEventListener(
        "click",
        async () => {

            if (!isHead()) {
                return;
            }

            if (!deleteStudentId) {
                return;
            }


            try {

                await deleteDoc(
                    doc(
                        db,
                        "students",
                        deleteStudentId
                    )
                );


                if (deleteModal) {

                    deleteModal.style.display =
                        "none";

                }


                deleteStudentId = null;


                showToast(
                    "Student Deleted Successfully"
                );


                await loadStudents();


            } catch (error) {

                console.error(error);

                alert(error.message);

            }

        }
    );

}


// ================================
// SEARCH - OWNER ONLY
// ================================

if (searchInput) {

    searchInput.addEventListener(
        "keyup",
        () => {

            // Student cannot use search

            if (!isHead()) {
                return;
            }


            const value =
                searchInput.value
                    .toLowerCase()
                    .trim();


            const cards =
                document.querySelectorAll(
                    ".student-card"
                );


            cards.forEach((card) => {

                const text =
                    card.innerText
                        .toLowerCase();


                if (
                    text.includes(value)
                ) {

                    card.style.display =
                        "block";

                } else {

                    card.style.display =
                        "none";

                }

            });

        }
    );

}


// ================================
// EXPORT PDF - OWNER ONLY
// ================================

if (pdfBtn) {

    pdfBtn.addEventListener(
        "click",
        () => {

            if (!isHead()) {
                return;
            }


            if (!currentUser) {

                alert(
                    "Please login first."
                );

                return;

            }


            if (
                typeof window.jspdf ===
                "undefined"
            ) {

                alert(
                    "PDF library not loaded."
                );

                return;

            }


            const { jsPDF } =
                window.jspdf;


            const pdf =
                new jsPDF();


            pdf.setFontSize(18);

            pdf.text(
                "AuthFlow Pro - Student List",
                20,
                20
            );


            pdf.setFontSize(10);

            pdf.text(
                `Total Students: ${totalStudents
                    ?.textContent || "0"
                }`,
                20,
                30
            );


            let y = 45;


            const cards =
                document.querySelectorAll(
                    ".student-card"
                );


            if (cards.length === 0) {

                pdf.text(
                    "No students found.",
                    20,
                    y
                );

            } else {

                cards.forEach(
                    (card, index) => {

                        const name =
                            card.querySelector(
                                "h3"
                            )?.textContent || "";


                        const paragraphs =
                            card.querySelectorAll(
                                "p"
                            );


                        pdf.setFontSize(12);

                        pdf.text(
                            `${index + 1}. ${name}`,
                            20,
                            y
                        );


                        y += 7;


                        paragraphs.forEach(
                            (p) => {

                                const text =
                                    p.textContent
                                        .trim();


                                pdf.setFontSize(9);


                                const lines =
                                    pdf.splitTextToSize(
                                        text,
                                        170
                                    );


                                pdf.text(
                                    lines,
                                    25,
                                    y
                                );


                                y +=
                                    lines.length * 5;

                            }
                        );


                        y += 5;


                        if (y > 270) {

                            pdf.addPage();

                            y = 20;

                        }

                    }
                );

            }


            pdf.save(
                "AuthFlow-Pro-Students.pdf"
            );

        }
    );

}


// ================================
// EXPORT EXCEL - OWNER ONLY
// ================================

if (excelBtn) {

    excelBtn.addEventListener(
        "click",
        () => {

            if (!isHead()) {
                return;
            }


            if (!currentUser) {

                alert(
                    "Please login first."
                );

                return;

            }


            if (
                typeof XLSX ===
                "undefined"
            ) {

                alert(
                    "Excel library not loaded."
                );

                return;

            }


            const cards =
                document.querySelectorAll(
                    ".student-card"
                );


            if (cards.length === 0) {

                alert(
                    "No students available to export."
                );

                return;

            }


            const students = [];


            cards.forEach((card) => {

                const name =
                    card.querySelector(
                        "h3"
                    )?.textContent
                        .trim() || "";


                const paragraphs =
                    card.querySelectorAll(
                        "p"
                    );


                const data = {

                    Name: name,

                    Email: "",

                    Mobile: "",

                    Course: "",

                    DOB: "",

                    Gender: "",

                    Address: ""

                };


                paragraphs.forEach(
                    (p) => {

                        const text =
                            p.textContent
                                .trim();


                        if (
                            text.startsWith(
                                "Email"
                            )
                        ) {

                            data.Email =
                                text.replace(
                                    "Email :",
                                    ""
                                ).trim();

                        }

                        else if (
                            text.startsWith(
                                "Mobile"
                            )
                        ) {

                            data.Mobile =
                                text.replace(
                                    "Mobile :",
                                    ""
                                ).trim();

                        }

                        else if (
                            text.startsWith(
                                "Course"
                            )
                        ) {

                            data.Course =
                                text.replace(
                                    "Course :",
                                    ""
                                ).trim();

                        }

                        else if (
                            text.startsWith(
                                "DOB"
                            )
                        ) {

                            data.DOB =
                                text.replace(
                                    "DOB :",
                                    ""
                                ).trim();

                        }

                        else if (
                            text.startsWith(
                                "Gender"
                            )
                        ) {

                            data.Gender =
                                text.replace(
                                    "Gender :",
                                    ""
                                ).trim();

                        }

                        else if (
                            text.startsWith(
                                "Address"
                            )
                        ) {

                            data.Address =
                                text.replace(
                                    "Address :",
                                    ""
                                ).trim();

                        }

                    }
                );


                students.push(data);

            });


            const worksheet =
                XLSX.utils.json_to_sheet(
                    students
                );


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

        }
    );

}


// ================================
// CHART - OWNER ONLY
// ================================

function drawChart(
    male,
    female,
    other
) {

    // No chart for student

    if (!isHead()) {
        return;
    }


    if (!chartCanvas) {
        return;
    }


    if (
        typeof Chart ===
        "undefined"
    ) {

        console.warn(
            "Chart.js not loaded."
        );

        return;

    }


    if (studentChart) {

        studentChart.destroy();

    }


    studentChart =
        new Chart(
            chartCanvas,
            {

                type: "doughnut",

                data: {

                    labels: [
                        "Male",
                        "Female",
                        "Other"
                    ],

                    datasets: [

                        {

                            data: [
                                male,
                                female,
                                other
                            ]

                        }

                    ]

                },

                options: {

                    responsive: true,

                    plugins: {

                        legend: {

                            position:
                                "bottom"

                        }

                    }

                }

            }
        );

}