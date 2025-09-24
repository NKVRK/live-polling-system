import { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import WaitingView from '../components/student/WaitingView';
import AnsweringView from '../components/student/AnsweringView';
import ResultsView from '../components/student/ResultsView';
import ChatWindow from '../components/chat/ChatWindow';
import KickedOutPage from './KickedOutPage';

/**
 * A top-level component that manages the student's view state.
 * It determines whether to show a waiting screen, the question answering interface,
 * the results view, or a "kicked out" page based on events from the server.
 */
const StudentView = () => {
  // State to control which view is displayed: 'WAITING', 'ANSWERING', or 'RESULTS'.
  const [view, setView] = useState('WAITING');
  // State to hold the data for the current active poll.
  const [poll, setPoll] = useState(null);
  // State to hold the results of the current poll.
  const [results, setResults] = useState(null);
  // State to track if the student has been kicked by the teacher.
  const [isKicked, setIsKicked] = useState(false);
  // Custom hook to get the socket instance.
  const socket = useSocket();

  // This comprehensive effect hook manages all socket event listeners for the student.
  useEffect(() => {
    // --- Event Handlers ---

    // Handles the 'youHaveBeenKicked' event from the server.
    const handleKicked = (data) => {
      console.warn('Received kick event from server:', data.message);
      setIsKicked(true);
      sessionStorage.clear(); // Clear session to prevent auto-rejoin on refresh.
    };

    // Handles the start of a new poll.
    const handleNewPoll = (newPoll) => {
      setPoll(newPoll);
      setResults(null); // Reset results for the new question.
      setView('ANSWERING'); // Switch to the answering view.
    };

    // Handles real-time updates to the poll results.
    const handlePollUpdate = (update) => {
      if (update && update.poll) {
        setResults(update.poll.results);
      }
    };
    
    // Handles the end of the current poll.
    const handlePollEnd = () => {
        setPoll(null);
        setResults(null);
        setView('WAITING'); // Revert to the waiting view.
    };

    // --- Initial State Fetch ---
    
    // When the component mounts, ask the server for the current state.
    // This is crucial for students who join mid-poll or refresh the page.
    socket.emit('getStudentPollData', (data) => {
      if (data && data.poll) {
        setPoll(data.poll);
        // If the student has already answered this poll (e.g., after a refresh).
        if (data.hasAnswered) {
          setView('RESULTS'); // Go directly to the results view.
          // Pre-calculate the initial results percentages.
          const totalVotes = data.poll.answeredStudents.length;
          const initialResults = {};
           data.poll.options.forEach(option => {
            const voteCount = data.poll.results[option.text] || 0;
            initialResults[option.text] = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
          });
          setResults(initialResults);
        } else {
          // If the poll is active but the student hasn't answered yet.
          setView('ANSWERING');
        }
      } else {
        // If there's no active poll.
        setView('WAITING');
      }
    });

    // --- Socket Event Subscriptions ---
    socket.on('youHaveBeenKicked', handleKicked);
    socket.on('newPollStarted', handleNewPoll);
    socket.on('pollResultsUpdate', handlePollUpdate);
    socket.on('pollEnded', handlePollEnd);

    // --- Cleanup Function ---
    // This function runs when the component unmounts to prevent memory leaks.
    return () => {
      socket.off('youHaveBeenKicked', handleKicked);
      socket.off('newPollStarted', handleNewPoll);
      socket.off('pollResultsUpdate', handlePollUpdate);
      socket.off('pollEnded', handlePollEnd);
    };
  }, [socket]); // Dependency array ensures listeners are set up once.

  // Function called by AnsweringView when the student submits their choice.
  const handleSubmitAnswer = (answerIndices) => {
    if (!poll) return;
    // Convert selected option indices to their text values.
    const answersAsText = answerIndices.map(index => poll.options[index].text);
    // Emit the answer to the server.
    socket.emit('submitAnswer', { pollId: poll.id, answers: answersAsText }, (response) => {
      if (response.success) {
        // On successful submission, switch to the results view.
        setView('RESULTS');
      } else {
        // Handle potential errors, e.g., submitting after the timer runs out.
        if (response.message.includes('not active')) {
          setView('WAITING'); // If poll ended, go to waiting view.
        }
        alert(response.message);
      }
    });
  };

  // If the student was kicked, render the KickedOutPage exclusively.
  if (isKicked) {
    return <KickedOutPage />;
  }

  // Helper function to render the correct view based on the 'view' state.
  const renderView = () => {
    switch (view) {
      case 'ANSWERING':
        return <AnsweringView poll={poll} onSubmitAnswer={handleSubmitAnswer} />;
      case 'RESULTS':
        // Pass the poll data, ensuring it includes the latest results.
        const pollWithResults = { ...poll, results: results || poll.results || {} };
        return <ResultsView pollData={pollWithResults} />;
      default: // 'WAITING'
        return <WaitingView />;
    }
  };

  return (
    <div>
      {/* Render the dynamically chosen view. */}
      {renderView()}
      {/* The ChatWindow is always available to the student. */}
      <ChatWindow isTeacher={false} />
    </div>
  );
};

export default StudentView;