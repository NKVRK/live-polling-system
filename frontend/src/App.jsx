/**
 * @fileoverview The main application component that sets up the client-side routing.
 */
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Import all page components
import RoleSelection from './pages/RoleSelection';
import StudentName from './pages/StudentName';
import TeacherRouter from './pages/TeacherRouter';
import StudentView from './pages/StudentView';
import PollHistory from './pages/PollHistory';
import KickedOutPage from './pages/KickedOutPage';

/**
 * The root component of the application.
 * It uses a global state from SocketContext to handle the 'kicked out' screen.
 */
function App() {
  return (
    <Router>
      <Routes>
        {/* Student Onboarding & Main View */}
        <Route path="/" element={<RoleSelection />} />
        <Route path="/student-name" element={<StudentName />} />
        <Route path="/student/poll" element={<StudentView />} />

        {/* Teacher Views */}
        <Route path="/teacher" element={<TeacherRouter />} />
        <Route path="/teacher/history" element={<PollHistory />} />
      </Routes>
    </Router>
  );
}

export default App;