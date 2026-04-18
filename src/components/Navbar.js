import { Link } from "react-router-dom";

export default function Navbar() {
    return <>
        <nav>
            <Link to="/">Dashboard</Link>
            <Link to="/tasks">Tasks</Link>
            <Link to="/calendar">Calendar</Link>
            <Link to="/statistics">Statistics</Link>
        </nav>
    </>
}