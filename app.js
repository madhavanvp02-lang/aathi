const API = "/api";


/* ---------------- SECTION SWITCHING ---------------- */

function showSection(section) {

    document
        .querySelectorAll(".dashboard-section")
        .forEach(item => {
            item.classList.add("hidden");
        });

    document
        .getElementById(section)
        .classList.remove("hidden");

    document
        .querySelectorAll(".menu-item")
        .forEach(item => {
            item.classList.remove("active");
        });

    const buttons =
        document.querySelectorAll(".menu-item");

    buttons.forEach(button => {

        if (
            button.innerText
                .toLowerCase()
                .includes(
                    section === "overview"
                        ? "overview"
                        : section
                )
        ) {
            button.classList.add("active");
        }

    });

    if (section === "students") {
        loadStudents();
    }

    if (section === "attendance") {
        loadAttendance();
        loadStudentOptions();
    }

    if (section === "activities") {
        loadActivities();
    }
}


/* ---------------- DASHBOARD ---------------- */

async function loadStats() {

    const response =
        await fetch(`${API}/stats`);

    const data =
        await response.json();

    document.getElementById(
        "totalStudents"
    ).textContent = data.students;

    document.getElementById(
        "totalActivities"
    ).textContent = data.activities;

    document.getElementById(
        "attendancePercentage"
    ).textContent =
        `${data.attendancePercentage}%`;
}


/* ---------------- STUDENTS ---------------- */

async function loadStudents() {

    const response =
        await fetch(`${API}/students`);

    const students =
        await response.json();

    const table =
        document.getElementById(
            "studentTable"
        );

    table.innerHTML = "";

    students.forEach(student => {

        const row =
            document.createElement("tr");

        row.innerHTML = `
            <td>
                <strong>${student.name}</strong>
            </td>

            <td>
                ${student.roll_no}
            </td>

            <td>
                ${student.class_name}
            </td>

            <td>
                ${student.email || "-"}
            </td>
        `;

        table.appendChild(row);

    });
}


async function addStudent() {

    const name =
        document.getElementById(
            "studentName"
        ).value;

    const roll_no =
        document.getElementById(
            "studentRoll"
        ).value;

    const class_name =
        document.getElementById(
            "studentClass"
        ).value;

    const email =
        document.getElementById(
            "studentEmail"
        ).value;

    if (!name || !roll_no || !class_name) {

        alert(
            "Please fill all required fields."
        );

        return;
    }

    const response =
        await fetch(
            `${API}/students`,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    name,
                    roll_no,
                    class_name,
                    email
                })
            }
        );

    const data =
        await response.json();

    alert(data.message || data.error);

    closeStudentModal();

    loadStudents();
    loadStats();
}


/* ---------------- ATTENDANCE ---------------- */

async function loadStudentOptions() {

    const response =
        await fetch(`${API}/students`);

    const students =
        await response.json();

    const select =
        document.getElementById(
            "attendanceStudent"
        );

    select.innerHTML = `
        <option value="">
            Select Student
        </option>
    `;

    students.forEach(student => {

        const option =
            document.createElement("option");

        option.value =
            student.id;

        option.textContent =
            `${student.name} — ${student.roll_no}`;

        select.appendChild(option);

    });
}


async function markAttendance() {

    const student_id =
        document.getElementById(
            "attendanceStudent"
        ).value;

    const date =
        document.getElementById(
            "attendanceDate"
        ).value;

    const status =
        document.getElementById(
            "attendanceStatus"
        ).value;

    if (!student_id || !date) {

        alert(
            "Please select student and date."
        );

        return;
    }

    const response =
        await fetch(
            `${API}/attendance`,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    student_id,
                    date,
                    status
                })
            }
        );

    const data =
        await response.json();

    alert(data.message || data.error);

    loadAttendance();
    loadStats();
}


async function loadAttendance() {

    const response =
        await fetch(`${API}/attendance`);

    const records =
        await response.json();

    const table =
        document.getElementById(
            "attendanceTable"
        );

    table.innerHTML = "";

    records.forEach(record => {

        const row =
            document.createElement("tr");

        let statusClass =
            record.status === "Present"
                ? "present"
                : record.status === "Absent"
                    ? "absent"
                    : "late";

        row.innerHTML = `
            <td>
                <strong>
                    ${record.name}
                </strong>
            </td>

            <td>
                ${record.roll_no}
            </td>

            <td>
                ${record.date}
            </td>

            <td>
                <span class="${statusClass}">
                    ${record.status}
                </span>
            </td>
        `;

        table.appendChild(row);

    });
}


/* ---------------- ACTIVITIES ---------------- */

async function loadActivities() {

    const response =
        await fetch(`${API}/activities`);

    const activities =
        await response.json();

    const grid =
        document.getElementById(
            "activityGrid"
        );

    grid.innerHTML = "";

    if (activities.length === 0) {

        grid.innerHTML = `
            <div class="panel">
                No activities yet.
                Create your first curriculum activity.
            </div>
        `;

        return;
    }

    activities.forEach(activity => {

        const card =
            document.createElement("div");

        card.className =
            "activity-card-dashboard";

        card.innerHTML = `

            <span class="subject">
                ${activity.subject}
            </span>

            <h3>
                ${activity.title}
            </h3>

            <p>
                ${activity.description || "No description provided."}
            </p>

            <p>
                📅 ${activity.date || "No date"}
            </p>

        `;

        grid.appendChild(card);

    });
}


async function addActivity() {

    const title =
        document.getElementById(
            "activityTitle"
        ).value;

    const subject =
        document.getElementById(
            "activitySubject"
        ).value;

    const description =
        document.getElementById(
            "activityDescription"
        ).value;

    const date =
        document.getElementById(
            "activityDate"
        ).value;

    if (!title || !subject) {

        alert(
            "Title and subject are required."
        );

        return;
    }

    const response =
        await fetch(
            `${API}/activities`,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    title,
                    subject,
                    description,
                    date
                })
            }
        );

    const data =
        await response.json();

    alert(data.message || data.error);

    closeActivityModal();

    loadActivities();
    loadStats();
}


/* ---------------- MODALS ---------------- */

function openStudentModal() {

    document
        .getElementById("studentModal")
        .classList.add("show");

}

function closeStudentModal() {

    document
        .getElementById("studentModal")
        .classList.remove("show");

}


function openActivityModal() {

    document
        .getElementById("activityModal")
        .classList.add("show");

}

function closeActivityModal() {

    document
        .getElementById("activityModal")
        .classList.remove("show");

}


/* ---------------- START APP ---------------- */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        if (
            document.getElementById(
                "totalStudents"
            )
        ) {

            loadStats();

        }

        const dateInput =
            document.getElementById(
                "attendanceDate"
            );

        if (dateInput) {

            dateInput.value =
                new Date()
                    .toISOString()
                    .split("T")[0];

        }

    }
);