
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Dashboard() {
    const [exams, setExams] = useState([]);

    const navigate = useNavigate();

    const token = localStorage.getItem("token");

    const student = JSON.parse(
        localStorage.getItem("student") || "null"
    );

    useEffect(() => {

        if (!token) {
            navigate("/");
            return;
        }

        const fetchExams = async () => {
            try {
                const response = await axios.get(
                    "http://localhost:5000/api/exams",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setExams(response.data);

            } catch (error) {
                alert("Unable to load exams");
            }
        };

        fetchExams();

    }, [token, navigate]);

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("student");

        navigate("/");
    };

    return (
        <div className="dashboard">

            <nav className="navbar">

                <h2>Online Examination System</h2>

                <div>
                    <button
                        className="secondary-btn"
                        onClick={() => navigate("/results")}
                    >
                        My Results
                    </button>

                    <button
                        className="logout-btn"
                        onClick={logout}
                    >
                        Logout
                    </button>
                </div>

            </nav>

            <div className="dashboard-content">

                <h1>
                    Welcome, {student?.name || "Student"}!
                </h1>

                <p>Select an examination to begin.</p>

                {/* ADD QUIZ BUTTON */}

                <button
                    className="add-quiz-btn"
                    onClick={() => navigate("/add-quiz")}
                >
                    + Add Quiz
                </button>

                <h2>Available Examinations</h2>

                <div className="exam-grid">

                    {exams.map((exam) => (

                        <div className="exam-card" key={exam.id}>

                            <h2>{exam.title}</h2>

                            <p>{exam.description}</p>

                            <p>
                                Duration: {exam.duration} minutes
                            </p>

                            <button
                                onClick={() => navigate(`/exam/${exam.id}`)}
                            >
                                Start Exam
                            </button>

                        </div>

                    ))}

                </div>

                {exams.length === 0 && (
                    <p>No exams available.</p>
                )}

            </div>

        </div>
    );
}

export default Dashboard;
