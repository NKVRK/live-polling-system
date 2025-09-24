import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import PollResultsDisplay from '../components/poll/PollResultsDisplay';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ChatWindow from '../components/chat/ChatWindow';

/**
 * Renders the live results view for the current poll for the teacher.
 * This component displays real-time updates as students submit their answers.
 * @param {object} initialData - The initial state of the poll when the component loads.
 */
const TeacherPollResult = ({ initialData }) => {
  // State to hold the current poll data, initialized with data passed via props.
  const [pollData, setPollData] = useState(initialData.poll || null);
  // State to track if all students have answered, controlling the "Ask new question" button.
  const [isPollComplete, setIsPollComplete] = useState(initialData.isComplete || false);
  // Custom hook for the socket instance.
  const socket = useSocket();
  // Hook for navigation.
  const navigate = useNavigate();

  // Effect hook to listen for real-time poll updates from the server.
  useEffect(() => {
    // Handler function to update state when new results come in.
    const handlePollUpdate = (data) => {
      setPollData(data.poll);
      setIsPollComplete(data.isComplete);
    };

    // Subscribe to the 'pollResultsUpdate' event.
    socket.on('pollResultsUpdate', handlePollUpdate);

    // Cleanup function to unsubscribe from the event when the component unmounts.
    return () => {
      socket.off('pollResultsUpdate', handlePollUpdate);
    };
  }, [socket]); // Re-run effect if the socket instance changes.

  // Function to handle the "Ask a new question" button click.
  const handleAskNewQuestion = () => {
    // Emit an event to the server to clear the current poll.
    socket.emit('clearPoll', (response) => {
      if (!response.success) {
        alert('Could not clear the poll. Please try again.');
      }
      // The TeacherRouter component will automatically handle switching back
      // to the create poll view upon receiving the 'pollEnded' event.
    });
  };

  // If poll data is not yet available, show a loading spinner.
  if (!pollData) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-8">
      <div className="w-full max-w-3xl">

        {/* Button to navigate to the poll history page. */}
        <div className="w-full text-right mb-6">
            <button
                onClick={() => navigate('/teacher/history')}
                className="px-5 py-2 rounded-full text-white font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg"
            >
                View Poll history
            </button>
        </div>

        <h1 className="text-black mb-2 text-xl font-bold">Question</h1>

        {/* Component to display the poll question and the result bars. */}
        <PollResultsDisplay pollData={pollData} />

        {/* "Ask a new question" button with a tooltip. */}
        <div className="relative inline-block group flex justify-center mt-8 w-max self-center">
          <button
            onClick={handleAskNewQuestion}
            // Button is disabled until all students have voted.
            disabled={!isPollComplete}
            className={`
              px-8 py-3 rounded-lg text-white font-semibold
              bg-gradient-to-r from-purple-600 to-indigo-600
              hover:from-purple-700 hover:to-indigo-700 transition-all duration-200
              ${!isPollComplete ? 'opacity-50 cursor-not-allowed' : 'shadow-lg hover:shadow-xl'}
            `}
          >
            + Ask a new question
          </button>

          {/* Tooltip that appears on hover when the button is disabled. */}
          {!isPollComplete && (
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-3 py-1 bg-gray-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 invisible group-hover:visible">
              All students must answer the poll to ask a new question
            </span>
          )}
        </div>
      </div>
      {/* Teacher's chat window. */}
      <ChatWindow isTeacher={true} />
    </div>
  );
};

export default TeacherPollResult;