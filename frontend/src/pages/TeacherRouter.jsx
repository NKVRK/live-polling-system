import { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import TeacherCreatePoll from './TeacherCreatePoll';
import TeacherPollResult from './TeacherPollResult';
import LoadingSpinner from '../components/ui/LoadingSpinner';

/**
 * A router component that determines which view to show the teacher.
 * If a poll is currently active, it shows the TeacherPollResult component.
 * Otherwise, it shows the TeacherCreatePoll component to allow creating a new poll.
 */
const TeacherRouter = () => {
  // State to hold the current poll state ({ poll, isComplete } or null).
  const [pollState, setPollState] = useState(null);
  // State to manage loading while fetching the initial poll state.
  const [isLoading, setIsLoading] = useState(true);
  // Custom hook to get the socket instance.
  const socket = useSocket();

  // Effect hook to manage socket listeners and fetch initial data.
  useEffect(() => {
    // 1. Fetch Initial State: When the component mounts, ask the server if a poll is already live.
    // This handles cases where the teacher refreshes the page mid-poll.
    socket.emit('getLivePollData', (data) => {
      setPollState(data); // Store the response ({ poll, isComplete } or null).
      setIsLoading(false); // Stop loading.
    });

    // 2. Set up Event Listeners:
    
    // Listener for when a new poll is started (by this user).
    // This updates the state and triggers a re-render to show the results page.
    const handlePollStarted = (pollData) => {
      setPollState({ poll: pollData, isComplete: false });
    };

    // Listener for when the current poll is cleared/ended.
    // This resets the state to null, triggering a re-render to show the create page.
    const handlePollEnded = () => {
      setPollState(null);
    };

    // Subscribe to the events.
    socket.on('newPollStarted', handlePollStarted);
    socket.on('pollEnded', handlePollEnded);

    // 3. Cleanup: Unsubscribe from events when the component unmounts.
    return () => {
      socket.off('newPollStarted', handlePollStarted);
      socket.off('pollEnded', handlePollEnded);
    };
  }, [socket]); // Dependency array ensures this runs only when the socket connection is established.

  // While fetching the initial poll state, show a loading spinner.
  if (isLoading) {
    return <LoadingSpinner />;
  }

  // --- Conditional Rendering Logic ---
  
  // If a poll is active (pollState is not null and has a poll object),
  // render the results page and pass the current poll data as a prop.
  if (pollState && pollState.poll) {
    return <TeacherPollResult initialData={pollState} />;
  } else {
    // Otherwise, if no poll is active, render the poll creation page.
    return <TeacherCreatePoll />;
  }
};

export default TeacherRouter;