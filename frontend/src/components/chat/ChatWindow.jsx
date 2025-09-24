import { useState, useEffect, useRef } from 'react';
import { useSocket } from '../../context/SocketContext';
import { IoSend } from "react-icons/io5";

/**
 * A floating chat window component with tabs for chat and participants.
 * Teachers have the additional ability to kick students from the participant list.
 * @param {boolean} isTeacher - Flag to enable teacher-specific functionalities.
 */
const ChatWindow = ({ isTeacher = false }) => {
  // State to manage the chat window's visibility.
  const [isOpen, setIsOpen] = useState(false);
  // State to toggle between 'chat' and 'participants' tabs.
  const [activeTab, setActiveTab] = useState('chat');
  // State to store the array of chat messages.
  const [messages, setMessages] = useState([]);
  // State to store the list of participants (students).
  const [participants, setParticipants] = useState([]);
  // State for the new message input field.
  const [newMessage, setNewMessage] = useState('');
  // Custom hook to get the socket instance.
  const socket = useSocket();
  // Ref to the chat body DOM element for auto-scrolling.
  const chatBodyRef = useRef(null);

  // Effect to scroll to the bottom of the chat window when new messages arrive.
  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [messages]);

  // Effect to set up and tear down all socket event listeners for the chat.
  useEffect(() => {
    // --- Event Handlers ---
    const handleNewMessage = (message) => setMessages(prev => [...prev, message]);
    const handleStudentsUpdate = (studentList) => setParticipants(studentList);
    const handleChatHistory = (history) => setMessages(history);

    // --- Subscriptions ---
    socket.on('newMessage', handleNewMessage);
    socket.on('studentsUpdate', handleStudentsUpdate);
    socket.on('chatHistory', handleChatHistory); // To load previous messages on join.

    // --- Cleanup ---
    return () => {
      socket.off('newMessage', handleNewMessage);
      socket.off('studentsUpdate', handleStudentsUpdate);
      socket.off('chatHistory', handleChatHistory);
    };
  }, [socket]);

  // Handles sending a new message.
  const handleSendMessage = (e) => {
    e.preventDefault(); // Prevent form submission from reloading the page.
    if (newMessage.trim()) {
      // Emit the message to the server and clear the input field on acknowledgment.
      socket.emit('sendMessage', newMessage.trim(), () => setNewMessage(''));
    }
  };

  // Handles the teacher's action to kick a student.
  const handleKickStudent = (studentId) => {
    if (window.confirm('Are you sure you want to kick this student?')) {
      socket.emit('kickStudent', { studentId }, (response) => {
        if (!response.success) alert(`Error: ${response.message}`);
      });
    }
  };

  return (
    <>
      {/* Floating Action Button to open/close the chat window. */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center shadow-lg hover:bg-indigo-700 transition-all z-50"
      >
        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
      </button>

      {/* The main chat window, rendered conditionally. */}
      {isOpen && (
        <div className="fixed bottom-28 right-8 w-96 h-[500px] bg-white rounded-lg shadow-2xl flex flex-col z-40">
          {/* Tab navigation. */}
          <div className="flex border-b">
            <button onClick={() => setActiveTab('chat')} className={`flex-1 p-3 font-semibold ${activeTab === 'chat' ? 'bg-gray-100 text-indigo-600' : 'text-gray-500'}`}>Chat</button>
            <button onClick={() => setActiveTab('participants')} className={`flex-1 p-3 font-semibold ${activeTab === 'participants' ? 'bg-gray-100 text-indigo-600' : 'text-gray-500'}`}>Participants ({participants.length})</button>
          </div>

          {/* Conditional rendering of the active tab's content. */}
          {activeTab === 'chat' ? (
            <div className="flex-1 flex flex-col">
              {/* Message display area. */}
              <div ref={chatBodyRef} className="flex-1 p-4 space-y-4 overflow-y-auto">
                {messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.socketId === socket.id ? 'justify-end' : 'justify-start'}`}>
                    <div className="flex flex-col">
                        <span className={`text-xs text-gray-500 ${msg.socketId === socket.id ? 'text-right' : 'text-left'} px-1`}>{msg.sender}</span>
                        <div className={`p-3 rounded-lg max-w-xs ${msg.socketId === socket.id ? 'bg-indigo-500 text-white' : 'bg-gray-200 text-gray-800'}`}>
                          {msg.text}
                        </div>
                    </div>
                  </div>
                ))}
              </div>
              {/* Message input form. */}
              <form onSubmit={handleSendMessage} className="p-4 border-t">
                  <div className="flex items-center space-x-2">
                      <input
                          type="text"
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          placeholder="Type a message..."
                      />
                      <button
                          type="submit"
                          disabled={!newMessage.trim()}
                          className="p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                          <IoSend size={20} />
                      </button>
                  </div>
              </form>
            </div>
          ) : (
            // Participants list view.
            <div className="flex-1 p-4 overflow-y-auto">
                <div className="flex justify-between border-b pb-2 text-gray-500 font-bold px-2">
                    <span>Name</span>
                    {isTeacher && <span>Action</span>}
                </div>
                <div className="space-y-2 mt-2">
                    {participants.map(p => (
                    <div key={p.id} className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                        <span className="text-gray-800">{p.name}</span>
                        {/* The "Kick out" button is only visible to the teacher. */}
                        {isTeacher && (
                            <button onClick={() => handleKickStudent(p.id)} className="text-red-500 hover:text-red-700 font-semibold">Kick out</button>
                        )}
                    </div>
                    ))}
                </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default ChatWindow;