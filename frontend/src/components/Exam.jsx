import { useEffect, useState } from "react";
import axios from "axios";

import { useParams, useNavigate } from "react-router-dom";

function Exam() {

    const { id } = useParams();

    const navigate = useNavigate();

    const token = localStorage.getItem("token");

    const [exam, setExam] = useState(null);

    const [questions, setQuestions] = useState([]);

    const [answers, setAnswers] = useState({});

    const [timeLeft, setTimeLeft] = useState(null);

    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {

        if (!token) {
            navigate("/");
            return;
        }

        const fetchQuestions = async () => {

            try {
                const response = await axios.get(
                    `http://localhost:5000/api/exams/${id}/questions`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setExam(response.data.exam);

                setQuestions(response.data.questions);

                setTimeLeft(response.data.exam.duration * 60);

            } catch (error) {
                alert("Unable to load exam");
                navigate("/dashboard");
            }
        };

        fetchQuestions();

    }, [id, token, navigate]);

    useEffect(() => {

        if (timeLeft === null || submitted) {
            return;
        }

        if (timeLeft <= 0) {
            handleSubmit();
            return;
        }

        const timer = setTimeout(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearTimeout(timer);

    }, [timeLeft, submitted]);

    const selectAnswer = (questionId, option) => {

        setAnswers(prev => ({
            ...prev,
            [questionId]: option
        }));

    };

    const handleSubmit = async () => {

        if (submitted) return;

        setSubmitted(true);

        try {

            const response = await axios.post(
                `http://localhost:5000/api/exams/${id}/submit`,
                {
                    answers
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            navigate("/results", {
                state: {
                    score: response.data.score,
                    total: response.data.totalQuestions,
                    justSubmitted: true
                }
            });

        } catch (error) {

            setSubmitted(false);

            alert(
                error.response?.data?.message ||
                "Unable to submit exam"
            );

        }
    };

    const formatTime = (seconds) => {

        const minutes = Math.floor(seconds / 60);

        const remainingSeconds = seconds % 60;

        return `${minutes}:${remainingSeconds
            .toString()
            .padStart(2, "0")}`;

    };

    if (!exam || timeLeft === null) {
        return <h2 className="loading">Loading exam...</h2>;
    }

    return (
        <div className="exam-container">

            <div className="exam-header">

                <h1>{exam.title}</h1>

                <div className="timer">
                    Time Left: {formatTime(timeLeft)}
                </div>

            </div>

            {questions.map((question, index) => (

                <div className="question-card" key={question.id}>

                    <h3>
                        {index + 1}. {question.question_text}
                    </h3>

                    {["A", "B", "C", "D"].map((option) => {

                        const optionText =
                            question[`option_${option.toLowerCase()}`];

                        return (

                            <label
                                className="option"
                                key={option}
                            >

                                <input
                                    type="radio"
                                    name={`question-${question.id}`}
                                    checked={
                                        answers[question.id] === option
                                    }
                                    onChange={() =>
                                        selectAnswer(question.id, option)
                                    }
                                />

                                {option}. {optionText}

                            </label>

                        );

                    })}

                </div>

            ))}

            <button
                className="submit-btn"
                onClick={handleSubmit}
                disabled={submitted}
            >
                Submit Exam
            </button>

        </div>
    );
}

export default Exam;