/**
 * @fileoverview This file sets up the Socket.IO context for the entire application.
 * It provides a single, shared socket instance to all components and handles
 * robust session re-establishment on reconnection.
 */

import { createContext, useContext, useEffect } from 'react';
import io from 'socket.io-client';

// Use an environment variable for the server URL
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000';

const socket = io(SOCKET_URL, {
  autoConnect: false,
});

const SocketContext = createContext();

/**
 * Custom hook to easily access the shared socket instance.
 * @returns {Socket} The socket instance.
 */
export const useSocket = () => {
  return useContext(SocketContext);
};

/**
 * Provider component that wraps the application to provide socket context.
 * It manages the socket connection lifecycle and session recovery.
 * @param {{children: React.ReactNode}} props - The child components to render.
 */
export const SocketProvider = ({ children }) => {
  useEffect(() => {
    /**
     * Handles the 'connect' event, attempting to re-establish a user's session
     * using data stored in sessionStorage.
     */
    const onConnect = () => {
      const role = sessionStorage.getItem('poll_role');
      const name = sessionStorage.getItem('poll_name');

      if (role) {
        socket.emit('reestablishSession', { role, name }, (response) => {
          if (response.success) {
            console.log('Session re-established successfully as:', { role, name });
          } else {
            console.error('Failed to re-establish session:', response.message);
            sessionStorage.clear();
          }
        });
      }
    };

    socket.connect();
    socket.on('connect', onConnect);

    // Cleanup function to run when the component unmounts
    return () => {
      socket.off('connect', onConnect);
      socket.disconnect();
    };
  }, []); // Empty dependency array ensures this runs only once

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};