import { BrowserRouter, Routes, Route } from "react-router-dom";
import AddQuiz from "./components/AddQuiz";
import Register from "./components/Register";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Exam from "./components/Exam";
import Results from "./components/Results";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                <Route path="/" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route path="/dashboard" element={<Dashboard />} />

                <Route path="/exam/:id" element={<Exam />} />

                <Route path="/results" element={<Results />} />
                <Route path="/add-quiz" element={<AddQuiz />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;