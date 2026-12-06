
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const db = require("./db");
const auth = require("./auth");

const app = express();

app.use(cors());
app.use(express.json());


// ================= REGISTRATION =================

app.post("/api/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const [existing] = await db.execute(
            "SELECT id FROM students WHERE email = ?",
            [email]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.execute(
            "INSERT INTO students (name, email, password) VALUES (?, ?, ?)",
            [name, email, hashedPassword]
        );

        res.status(201).json({
            message: "Registration successful"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Registration failed"
        });
    }
});


// ================= LOGIN =================

app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const [students] = await db.execute(
            "SELECT * FROM students WHERE email = ?",
            [email]
        );

        if (students.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const student = students[0];

        const match = await bcrypt.compare(
            password,
            student.password
        );

        if (!match) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: student.id },
            process.env.JWT_SECRET,
            { expiresIn: "2h" }
        );

        res.json({
            message: "Login successful",
            token,
            student: {
                id: student.id,
                name: student.name,
                email: student.email
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Login failed"
        });
    }
});


// ================= GET EXAMS =================

app.get("/api/exams", auth, async (req, res) => {
    try {
        const [exams] = await db.execute(
            "SELECT * FROM exams ORDER BY id DESC"
        );

        res.json(exams);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to fetch exams"
        });
    }
});


// ================= ADD NEW QUIZ =================

app.post("/api/exams", auth, async (req, res) => {
    const { title, description, duration, questions } = req.body;

    // Check quiz details
    if (
        !title ||
        !Number.isInteger(Number(duration)) ||
        Number(duration) <= 0 ||
        !Array.isArray(questions) ||
        questions.length === 0
    ) {
        return res.status(400).json({
            message: "Please enter quiz details and at least one question"
        });
    }

    // Check all question fields before inserting
    const validQuestions = questions.every(q =>
        q.question_text?.trim() &&
        q.option_a?.trim() &&
        q.option_b?.trim() &&
        q.option_c?.trim() &&
        q.option_d?.trim() &&
        ["A", "B", "C", "D"].includes(
            String(q.correct_option).toUpperCase()
        )
    );

    if (!validQuestions) {
        return res.status(400).json({
            message: "Please complete all question fields correctly"
        });
    }

    let connection;

    try {
        connection = await db.getConnection();

        await connection.beginTransaction();

        // Insert quiz into exams table
        const [examResult] = await connection.execute(
            `INSERT INTO exams (title, description, duration)
             VALUES (?, ?, ?)`,
            [
                title.trim(),
                description || "",
                Number(duration)
            ]
        );

        // Get newly created exam ID
        const examId = examResult.insertId;

        // Insert questions into questions table
        for (const q of questions) {
            await connection.execute(
                `INSERT INTO questions
                (exam_id, question_text, option_a, option_b,
                 option_c, option_d, correct_option)
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    examId,
                    q.question_text.trim(),
                    q.option_a.trim(),
                    q.option_b.trim(),
                    q.option_c.trim(),
                    q.option_d.trim(),
                    String(q.correct_option).toUpperCase()
                ]
            );
        }

        // Save all changes
        await connection.commit();

        res.status(201).json({
            message: "Quiz created successfully!",
            examId: examId
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error(error);

        res.status(500).json({
            message: "Failed to create quiz"
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
});


// ================= GET QUESTIONS =================

app.get("/api/exams/:id/questions", auth, async (req, res) => {
    try {
        const examId = req.params.id;

        const [exams] = await db.execute(
            "SELECT * FROM exams WHERE id = ?",
            [examId]
        );

        if (exams.length === 0) {
            return res.status(404).json({
                message: "Exam not found"
            });
        }

        const [questions] = await db.execute(
            `SELECT id, exam_id, question_text,
                    option_a, option_b, option_c, option_d
             FROM questions
             WHERE exam_id = ?`,
            [examId]
        );

        res.json({
            exam: exams[0],
            questions
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to fetch questions"
        });
    }
});


// ================= SUBMIT EXAM =================

app.post("/api/exams/:id/submit", auth, async (req, res) => {
    try {
        const examId = req.params.id;
        const answers = req.body.answers || {};

        const [exams] = await db.execute(
            "SELECT id FROM exams WHERE id = ?",
            [examId]
        );

        if (exams.length === 0) {
            return res.status(404).json({
                message: "Exam not found"
            });
        }

        const [questions] = await db.execute(
            "SELECT id, correct_option FROM questions WHERE exam_id = ?",
            [examId]
        );

        if (questions.length === 0) {
            return res.status(400).json({
                message: "This exam has no questions"
            });
        }

        let score = 0;

        questions.forEach(question => {
            const submittedAnswer = answers[question.id];

            if (
                submittedAnswer &&
                submittedAnswer.toUpperCase() === question.correct_option
            ) {
                score++;
            }
        });

        await db.execute(
            `INSERT INTO results
             (student_id, exam_id, score, total_questions)
             VALUES (?, ?, ?, ?)`,
            [
                req.studentId,
                examId,
                score,
                questions.length
            ]
        );

        res.json({
            message: "Exam submitted successfully",
            score,
            totalQuestions: questions.length
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Exam submission failed"
        });
    }
});


// ================= GET RESULTS =================

app.get("/api/results", auth, async (req, res) => {
    try {
        const [results] = await db.execute(
            `SELECT results.id,
                    exams.title,
                    results.score,
                    results.total_questions,
                    results.submitted_at
             FROM results
             JOIN exams ON results.exam_id = exams.id
             WHERE results.student_id = ?
             ORDER BY results.submitted_at DESC`,
            [req.studentId]
        );

        res.json(results);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to fetch results"
        });
    }
});


// ================= SERVER =================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
