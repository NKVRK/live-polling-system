import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import Header from '../components/ui/Header';

/**
 * Renders a page that prompts a student to enter their name
 * after selecting the 'student' role.
 */
const StudentName = () => {
  // State to store the value of the name input field.
  const [studentName, setStudentName] = useState('');
  // Hook for programmatic navigation.
  const navigate = useNavigate();
  // Custom hook to get the socket instance.
  const socket = useSocket();

  // Handler to update the studentName state as the user types.
  const handleNameChange = (event) => {
    setStudentName(event.target.value);
  };

  // Handler for the 'Continue' button click.
  const handleContinue = () => {
    // Basic validation: ensure the name is not empty or just whitespace.
    if (studentName.trim()) {
      const name = studentName.trim();
      // Emit the student's name to the server.
      socket.emit('setStudentName', { name }, (response) => {
        if (response.success) {
          // On success, save the name to session storage for persistence.
          sessionStorage.setItem('poll_name', name);
          // Navigate the student to the main polling view.
          navigate('/student/poll');
        } else {
          // If the server returns an error (e.g., name already taken), alert the user.
          alert(`Failed to set name: ${response.message}. Please try again.`);
        }
      });
    } else {
      // Alert if the name input is empty.
      alert('Please enter your name to continue.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      {/* Shared Header component. */}
      <Header />

      {/* Main content with title and description. */}
      <h1 className="text-4xl font-semiabold text-gray-900 mb-2 text-center">
        Let's <span className='font-bold'>Get Started</span>
      </h1>
      <p className="text-gray-600 text-lg mb-12 text-center max-w-xl">
        If you're a student, you'll be able to <strong className="font-bold text-gray-900">submit your answers</strong>, participate in live
        polls, and see how your responses compare with your classmates
      </p>

      {/* Name Input Section */}
      <div className="w-full max-w-md mb-12">
        <label htmlFor="studentName" className="block text-gray-700 text-lg font-medium mb-3">
          Enter your Name
        </label>
        <input
          type="text"
          id="studentName"
          className="w-full px-5 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-lg bg-gray-100 text-gray-800"
          placeholder="Rahul Bajaj"
          value={studentName}
          onChange={handleNameChange}
          autoComplete="name"
        />
      </div>

      {/* Continue Button */}
      <button
        onClick={handleContinue}
        // Button is disabled if the input is empty.
        disabled={!studentName.trim()}
        className={`
          px-12 py-3 rounded-full text-white text-lg font-semibold
          bg-gradient-to-r from-purple-600 to-indigo-600
          hover:from-purple-700 hover:to-indigo-700 transition-all duration-200
          ${!studentName.trim() ? 'opacity-50 cursor-not-allowed' : 'shadow-lg hover:shadow-xl'}
        `}
      >
        Continue
      </button>
    </div>
  );
};

export default StudentName;