import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import PollResultsDisplay from '../components/poll/PollResultsDisplay';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ChatWindow from '../components/chat/ChatWindow';

/**
 * Renders the Poll History page for the teacher.
 * This page fetches and displays a list of all previously conducted polls.
 */
const PollHistory = () => {
  // State to store the array of historical poll data.
  const [history, setHistory] = useState([]);
  // State to manage the loading status while fetching data.
  const [isLoading, setIsLoading] = useState(true);
  // Custom hook to get the socket instance.
  const socket = useSocket();
  // Hook for programmatic navigation.
  const navigate = useNavigate();

  // Effect hook to fetch the poll history when the component mounts.
  useEffect(() => {
    // Emit an event to the server to request the poll history.
    socket.emit('getPollHistory', (pollHistoryData) => {
      // Once the data is received, update the state.
      setHistory(pollHistoryData);
      // Set loading to false to render the content.
      setIsLoading(false);
    });
  }, [socket]); // Dependency array ensures this runs only once when the socket connection is established.

  // If data is still being fetched, display a loading spinner.
  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-8">
      <div className="w-full max-w-3xl">
        {/* Header section with title and a back button */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">View Poll History</h1>
          <button
            onClick={() => navigate('/teacher')} // Navigate back to the main teacher page.
            className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
          >
            &larr; Back to Live Poll
          </button>
        </div>

        {/* Conditional rendering based on whether any polls exist in the history. */}
        {history.length === 0 ? (
          // Display a message if no polls have been completed.
          <p className="text-center text-gray-500 text-lg">No polls have been completed yet.</p>
        ) : (
          // If there is history, map over the array and render each poll's results.
          <div className="space-y-12">
            {history.map((poll, index) => (
              <div key={poll.id}>
                {/* Display a title for each poll, e.g., "Question 1", "Question 2", etc. */}
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">Question {history.length - index}</h2>
                {/* Use the PollResultsDisplay component to show the details of each poll. */}
                <PollResultsDisplay pollData={poll} />
              </div>
            ))}
          </div>
        )}
      </div>
      {/* Teacher's chat window, remains accessible on the history page. */}
       <ChatWindow isTeacher={true} />
    </div>
  );
};

export default PollHistory;