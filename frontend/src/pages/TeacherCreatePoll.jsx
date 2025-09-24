import { useState } from 'react';
import { useSocket } from '../context/SocketContext';
import { FaChevronDown } from "react-icons/fa";
import Header from '../components/ui/Header';
import PollOptionsEditor from '../components/poll/PollOptionsEditor';

/**
 * Renders the poll creation form for the teacher.
 * Allows the teacher to define a question, options, and a timer.
 */
const TeacherCreatePoll = () => {
  // State for the poll question text.
  const [question, setQuestion] = useState('');
  // State for the poll timer duration in seconds.
  const [timer, setTimer] = useState(60);
  // State for the poll options, an array of objects.
  const [options, setOptions] = useState([
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
  ]);

  // Custom hook to get the socket instance for communication.
  const socket = useSocket();

  // Function to handle the form submission.
  const handleSubmitPoll = () => {
    // --- Input Validation ---
    if (!question.trim()) {
      alert('Please enter a question.');
      return;
    }
    if (options.some(opt => opt.text.trim() === '')) {
      alert('Please provide text for all options.');
      return;
    }
    // Check for duplicate options (case-insensitive).
    const optionTexts = options.map(opt => opt.text.trim().toLowerCase());
    const hasDuplicates = new Set(optionTexts).size !== optionTexts.length;
    if (hasDuplicates) {
      alert('Poll options must be unique.');
      return;
    }

    // Construct the poll object from the current state.
    const pollObject = {
      question: question.trim(),
      options: options.map(opt => ({ text: opt.text.trim(), isCorrect: opt.isCorrect })),
      timer: Number(timer),
    };

    // Emit the 'createPoll' event to the server with the new poll data.
    socket.emit('createPoll', pollObject, (response) => {
      if (response.success) {
        // No navigation is needed here. The parent TeacherRouter component
        // will listen for the 'newPollStarted' event and automatically switch the view.
        console.log('Poll created successfully.');
      } else {
        // Alert the user if the server responded with an error.
        alert(`Error: ${response.message}`);
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <Header />
      <div className="w-full max-w-3xl">
        {/* Page Title and Description */}
        <h1 className="text-4xl text-gray-900 mb-2">Let's <span className='font-semibold'>Get Started</span></h1>
        <p className="text-gray-600 text-lg mb-8">
          You'll have the ability to create and manage polls, ask questions, and monitor your students' responses in real-time.
        </p>

        {/* Question Input & Timer Selection */}
        <div className="mb-8">
          <div className='flex justify-between items-center mb-4'>
            <label className="block text-gray-700 font-semibold text-lg">Enter your question</label>
            <div className="relative w-48">
              {/* Dropdown for selecting the poll timer. */}
              <select
                value={timer}
                onChange={(e) => setTimer(e.target.value)}
                className="w-full pl-3 pr-10 py-2 border border-gray-300 rounded-lg shadow-sm appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value={15}>15 seconds</option>
                <option value={30}>30 seconds</option>
                <option value={45}>45 seconds</option>
                <option value={60}>60 seconds</option>
              </select>
              <FaChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>
          <div className="relative">
            {/* Textarea for the poll question. */}
            <textarea
              className="w-full p-4 border border-gray-200 rounded-lg shadow-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-100"
              rows="4"
              maxLength="100"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., What is the powerhouse of the cell?"
            />
            {/* Character counter for the question. */}
            <span className="absolute bottom-3 right-4 text-gray-400 text-sm">
              {question.length}/100
            </span>
          </div>
        </div>

        {/* Reusable component for adding, removing, and editing poll options. */}
        <PollOptionsEditor options={options} setOptions={setOptions} />

        {/* Submit Button */}
        <div className="text-right border-t pt-6">
          <button
            onClick={handleSubmitPoll}
            className="px-8 py-3 rounded-lg text-white font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            Ask Question
          </button>
        </div>
      </div>
    </div>
  );
};

export default TeacherCreatePoll;