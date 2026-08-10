const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const db = new sqlite3.Database("./database.db");

db.serialize(() => {

    db.run(`
        CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            roll_no TEXT NOT NULL,
            class_name TEXT NOT NULL,
            email TEXT
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS activities (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            subject TEXT NOT NULL,
            description TEXT,
            date TEXT
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS attendance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER,
            date TEXT,
            status TEXT
        )
    `);

    db.get("SELECT COUNT(*) AS count FROM students", (err, row) => {
        if (row.count === 0) {
            const students = [
                ["Arun Kumar", "ST001", "10-A", "arun@example.com"],
                ["Priya Sharma", "ST002", "10-A", "priya@example.com"],
                ["Rahul Raj", "ST003", "10-A", "rahul@example.com"],
                ["Divya S", "ST004", "10-A", "divya@example.com"],
                ["Kavin M", "ST005", "10-A", "kavin@example.com"]
            ];

            const stmt = db.prepare(`
                INSERT INTO students
                (name, roll_no, class_name, email)
                VALUES (?, ?, ?, ?)
            `);

            students.forEach(student => stmt.run(student));
            stmt.finalize();
        }
    });
});

/* ---------------- STUDENTS ---------------- */

app.get("/api/students", (req, res) => {
    db.all(
        "SELECT * FROM students ORDER BY id DESC",
        [],
        (err, rows) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json(rows);
        }
    );
});

app.post("/api/students", (req, res) => {

    const { name, roll_no, class_name, email } = req.body;

    if (!name || !roll_no || !class_name) {
        return res.status(400).json({
            error: "Name, roll number and class are required"
        });
    }

    db.run(
        `
        INSERT INTO students
        (name, roll_no, class_name, email)
        VALUES (?, ?, ?, ?)
        `,
        [name, roll_no, class_name, email],
        function(err) {

            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            res.json({
                message: "Student added successfully",
                id: this.lastID
            });
        }
    );
});

/* ---------------- ACTIVITIES ---------------- */

app.get("/api/activities", (req, res) => {

    db.all(
        "SELECT * FROM activities ORDER BY id DESC",
        [],
        (err, rows) => {

            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            res.json(rows);
        }
    );
});

app.post("/api/activities", (req, res) => {

    const {
        title,
        subject,
        description,
        date
    } = req.body;

    if (!title || !subject) {
        return res.status(400).json({
            error: "Title and subject are required"
        });
    }

    db.run(
        `
        INSERT INTO activities
        (title, subject, description, date)
        VALUES (?, ?, ?, ?)
        `,
        [title, subject, description, date],
        function(err) {

            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            res.json({
                message: "Activity created successfully",
                id: this.lastID
            });
        }
    );
});

/* ---------------- ATTENDANCE ---------------- */

app.post("/api/attendance", (req, res) => {

    const {
        student_id,
        date,
        status
    } = req.body;

    db.run(
        `
        INSERT INTO attendance
        (student_id, date, status)
        VALUES (?, ?, ?)
        `,
        [student_id, date, status],
        function(err) {

            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            res.json({
                message: "Attendance recorded",
                id: this.lastID
            });
        }
    );
});

app.get("/api/attendance", (req, res) => {

    const query = `
        SELECT
            attendance.id,
            students.name,
            students.roll_no,
            attendance.date,
            attendance.status
        FROM attendance
        JOIN students
        ON attendance.student_id = students.id
        ORDER BY attendance.date DESC
    `;

    db.all(query, [], (err, rows) => {

        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        res.json(rows);
    });
});

/* ---------------- DASHBOARD STATS ---------------- */

app.get("/api/stats", (req, res) => {

    const stats = {};

    db.get(
        "SELECT COUNT(*) AS total FROM students",
        [],
        (err, row) => {

            stats.students = row.total;

            db.get(
                "SELECT COUNT(*) AS total FROM activities",
                [],
                (err, row) => {

                    stats.activities = row.total;

                    db.get(
                        `
                        SELECT
                        COUNT(*) AS total,
                        SUM(CASE WHEN status = 'Present'
                        THEN 1 ELSE 0 END) AS present
                        FROM attendance
                        `,
                        [],
                        (err, row) => {

                            stats.attendanceTotal = row.total || 0;
                            stats.present = row.present || 0;

                            stats.attendancePercentage =
                                stats.attendanceTotal > 0
                                ? Math.round(
                                    (stats.present /
                                    stats.attendanceTotal) * 100
                                )
                                : 0;

                            res.json(stats);
                        }
                    );
                }
            );
        }
    );
});

app.get("*", (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "index.html")
    );
});

app.listen(PORT, () => {

    console.log(`
    ╔══════════════════════════════════════╗
    ║  Smart Curriculum Web App            ║
    ║                                      ║
    ║  Server running on:                  ║
    ║  http://localhost:${PORT}             ║
    ╚══════════════════════════════════════╝
    `);
});
