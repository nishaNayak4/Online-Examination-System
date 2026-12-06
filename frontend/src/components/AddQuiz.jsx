
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function AddQuiz() {
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [duration, setDuration] = useState("");

    const [questions, setQuestions] = useState([
        {
            question_text: "",
            option_a: "",
            option_b: "",
            option_c: "",
            option_d: "",
            correct_option: "A"
        }
    ]);

    const handleQuestionChange = (index, field, value) => {
        const updatedQuestions = [...questions];
        updatedQuestions[index][field] = value;
        setQuestions(updatedQuestions);
    };

    const addQuestion = () => {
        setQuestions([
            ...questions,
            {
                question_text: "",
                option_a: "",
                option_b: "",
                option_c: "",
                option_d: "",
                correct_option: "A"
            }
        ]);
    };

    const removeQuestion = (index) => {
        if (questions.length === 1) {
            alert("At least one question is required");
            return;
        }

        setQuestions(questions.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem("token");

            if (!token) {
                alert("Please login first");
                navigate("/login");
                return;
            }

            const response = await axios.post(
                "http://localhost:5000/api/exams",
                {
                    title,
                    description,
                    duration: Number(duration),
                    questions
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert(response.data.message);

            navigate("/dashboard");

        } catch (error) {
            console.error(error);

            alert(
                error.response?.data?.message ||
                "Unable to create quiz"
            );
        }
    };

    return (
        <div className="add-quiz">
            <h2>Create New Quiz</h2>

            <form onSubmit={handleSubmit}>

                <label>Quiz Title</label>
                <input
                    type="text"
                    placeholder="Enter quiz title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <label>Description</label>
                <textarea
                    placeholder="Enter quiz description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

                <label>Duration (minutes)</label>
                <input
                    type="number"
                    min="1"
                    placeholder="Enter duration"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    required
                />

                <hr />

                {questions.map((q, index) => (
                    <div className="question-box" key={index}>

                        <h3>Question {index + 1}</h3>

                        <label>Question</label>
                        <textarea
                            placeholder="Enter your question"
                            value={q.question_text}
                            onChange={(e) =>
                                handleQuestionChange(
                                    index,
                                    "question_text",
                                    e.target.value
                                )
                            }
                            required
                        />

                        <label>Option A</label>
                        <input
                            type="text"
                            value={q.option_a}
                            onChange={(e) =>
                                handleQuestionChange(
                                    index,
                                    "option_a",
                                    e.target.value
                                )
                            }
                            required
                        />

                        <label>Option B</label>
                        <input
                            type="text"
                            value={q.option_b}
                            onChange={(e) =>
                                handleQuestionChange(
                                    index,
                                    "option_b",
                                    e.target.value
                                )
                            }
                            required
                        />

                        <label>Option C</label>
                        <input
                            type="text"
                            value={q.option_c}
                            onChange={(e) =>
                                handleQuestionChange(
                                    index,
                                    "option_c",
                                    e.target.value
                                )
                            }
                            required
                        />

                        <label>Option D</label>
                        <input
                            type="text"
                            value={q.option_d}
                            onChange={(e) =>
                                handleQuestionChange(
                                    index,
                                    "option_d",
                                    e.target.value
                                )
                            }
                            required
                        />

                        <label>Correct Answer</label>
                        <select
                            value={q.correct_option}
                            onChange={(e) =>
                                handleQuestionChange(
                                    index,
                                    "correct_option",
                                    e.target.value
                                )
                            }
                        >
                            <option value="A">Option A</option>
                            <option value="B">Option B</option>
                            <option value="C">Option C</option>
                            <option value="D">Option D</option>
                        </select>

                        <button
                            type="button"
                            onClick={() => removeQuestion(index)}
                        >
                            Remove Question
                        </button>

                    </div>
                ))}

                <button type="button" onClick={addQuestion}>
                    + Add Another Question
                </button>

                <br /><br />

                <button type="submit">
                    Save Quiz
                </button>

                <button
                    type="button"
                    onClick={() => navigate("/dashboard")}
                >
                    Cancel
                </button>

            </form>
        </div>
    );
}

export default AddQuiz;
