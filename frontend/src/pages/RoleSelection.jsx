import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import Header from '../components/ui/Header';

/**
 * The initial landing page for users.
 * It allows a user to select their role as either a 'student' or a 'teacher'.
 */
const RoleSelection = () => {
  // State to track the currently selected role ('student' or 'teacher').
  const [selectedRole, setSelectedRole] = useState(null);
  // Hook for programmatic navigation.
  const navigate = useNavigate();
  // Custom hook to get the socket instance.
  const socket = useSocket();

  // Function to handle the 'Continue' button click.
  const handleContinue = () => {
    // Do nothing if no role has been selected.
    if (!selectedRole) return;

    // Emit the selected role to the server.
    socket.emit('roleSelected', { role: selectedRole }, (response) => {
      if (response.success) {
        // If the server confirms, store the role in session storage for persistence.
        sessionStorage.setItem('poll_role', selectedRole);
        
        // Navigate to the appropriate next page based on the selected role.
        if (selectedRole === 'student') {
          navigate('/student-name');
        } else if (selectedRole === 'teacher') {
          navigate('/teacher');
        }
      } else {
        // Alert the user if the server responded with an error.
        alert(`Error: ${response.message}`);
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      {/* Shared Header component. */}
      <Header />

      {/* Welcome text and instructions. */}
      <h1 className="text-4xl font-semibold text-gray-900 mb-2 text-center">
        Welcome to the <span className='font-bold'>Live Polling System</span>
      </h1>
      <p className="text-gray-600 text-lg mb-12 text-center max-w-lg">
        Please select the role that best describes you to begin using the live polling system
      </p>

      {/* Role selection cards. */}
      <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-8 mb-12">
        {/* Student Role Card */}
        <div
          className={`
            w-80 h-max p-6 rounded-xl border-2 cursor-pointer transition-all duration-200
            ${selectedRole === 'student' ? 'border-indigo-600 shadow-lg' : 'border-gray-200 hover:border-gray-300'}
            flex flex-col justify-center items-start
          `}
          onClick={() => setSelectedRole('student')}
        >
          <h2 className={`text-xl font-bold ${selectedRole === 'student' ? 'text-indigo-700' : 'text-gray-800'} mb-2`}>
            I'm a Student
          </h2>
          <p className="text-gray-500 text-sm">
            Lorem Ipsum is simply dummy text of the printing and typesetting industry
          </p>
        </div>

        {/* Teacher Role Card */}
        <div
          className={`
            w-80 h-max p-6 rounded-xl border-2 cursor-pointer transition-all duration-200
            ${selectedRole === 'teacher' ? 'border-indigo-600 shadow-lg' : 'border-gray-200 hover:border-gray-300'}
            flex flex-col justify-center items-start
          `}
          onClick={() => setSelectedRole('teacher')}
        >
          <h2 className={`text-xl font-bold ${selectedRole === 'teacher' ? 'text-indigo-700' : 'text-gray-800'} mb-2`}>
            I'm a Teacher
          </h2>
          <p className="text-gray-500 text-sm">
            Submit answers and view live poll results in real-time.
          </p>
        </div>
      </div>

      {/* Continue Button */}
      <button
        onClick={handleContinue}
        // Button is disabled until a role is selected.
        disabled={!selectedRole}
        className={`
          px-12 py-3 rounded-full text-white text-lg font-semibold
          bg-gradient-to-r from-purple-600 to-indigo-600
          hover:from-purple-700 hover:to-indigo-700 transition-all duration-200
          ${!selectedRole ? 'opacity-50 cursor-not-allowed' : 'shadow-lg hover:shadow-xl'}
        `}
      >
        Continue
      </button>
    </div>
  );
};

export default RoleSelection;