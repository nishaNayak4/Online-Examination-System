import { useEffect, useState } from "react";
import axios from "axios";

import { useLocation, useNavigate } from "react-router-dom";

function Results() {

    const location = useLocation();

    const navigate = useNavigate();

    const token = localStorage.getItem("token");

    const [results, setResults] = useState([]);

    const score = location.state?.score;

    const total = location.state?.total;

    const justSubmitted = location.state?.justSubmitted;

    useEffect(() => {

        if (!token) {
            navigate("/");
            return;
        }

        const fetchResults = async () => {

            try {

                const response = await axios.get(
                    "http://localhost:5000/api/results",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setResults(response.data);

            } catch (error) {

                alert("Unable to fetch results");

            }

        };

        fetchResults();

    }, [token, navigate]);

    return (
        <div className="results-container">

            <h1>My Results</h1>

            {justSubmitted && (
                <div className="score-card">

                    <h2>Exam Submitted Successfully!</h2>

                    <h3>
                        Your Score: {score} / {total}
                    </h3>

                    <p>
                        Percentage: {total > 0
                            ? ((score / total) * 100).toFixed(2)
                            : 0}%
                    </p>

                </div>
            )}

            <h2>Result History</h2>

            {results.length === 0 ? (
                <p>No results yet.</p>
            ) : (

                <div className="results-list">

                    {results.map((result) => (

                        <div className="result-card" key={result.id}>

                            <h3>{result.title}</h3>

                            <p>
                                Score: {result.score} / {result.total_questions}
                            </p>

                            <p>
                                Percentage: {(
                                    result.score /
                                    result.total_questions *
                                    100
                                ).toFixed(2)}%
                            </p>

                            <p>
                                Submitted: {
                                    new Date(result.submitted_at)
                                        .toLocaleString()
                                }
                            </p>

                        </div>

                    ))}

                </div>

            )}

            <button onClick={() => navigate("/dashboard")}>
                Back to Dashboard
            </button>

        </div>
    );
}

export default Results;