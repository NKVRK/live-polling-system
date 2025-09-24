import { useState, useEffect } from 'react';
import { FiClock } from 'react-icons/fi';

/**
 * Renders the view for a student to answer an active poll.
 * It displays the question, options, a countdown timer, and a submit button.
 * @param {object} poll - The poll object containing the question, options, and timer.
 * @param {function} onSubmitAnswer - Callback function to execute when the student submits their answer.
 */
const AnsweringView = ({ poll, onSubmitAnswer }) => {
  // State to keep track of the indices of the selected options. Supports multiple selections.
  const [selectedIndices, setSelectedIndices] = useState([]);
  // State to manage the countdown timer. Initialized with the poll's duration.
  const [timeLeft, setTimeLeft] = useState(poll.timer);

  // Effect hook to handle the countdown timer logic.
  useEffect(() => {
    // If time runs out, automatically submit the currently selected answers.
    if (timeLeft <= 0) {
      onSubmitAnswer(selectedIndices);
      return; // Stop the effect.
    }

    // Set up an interval to decrement the timer every second.
    const intervalId = setInterval(() => setTimeLeft(t => t - 1), 1000);

    // Cleanup function: clear the interval when the component unmounts or dependencies change.
    return () => clearInterval(intervalId);
  }, [timeLeft, onSubmitAnswer, selectedIndices]); // Dependencies for the effect.

  // Handles the selection and deselection of poll options.
  const handleOptionSelect = (index) => {
    setSelectedIndices(prev => {
      if (prev.includes(index)) {
        return prev.filter(item => item !== index); // If already selected, deselect it.
      } else {
        return [...prev, index]; // Otherwise, add it to the selection.
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header section with title and countdown timer. */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Question</h2>
          <div className="flex items-center space-x-2 text-red-500 font-semibold text-lg bg-red-100 px-3 py-1 rounded-full">
            <FiClock />
            <span>00:{timeLeft.toString().padStart(2, '0')}</span>
          </div>
        </div>

        {/* Main card for the poll question and options. */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="bg-gray-700 text-white p-4 rounded-tr-lg rounded-tl-lg mb-6 text-lg font-medium">
            {poll.question}
          </div>

          {/* Container for the selectable options. */}
          <div className="space-y-4 p-8">
            {poll.options.map((option, index) => {
              const isSelected = selectedIndices.includes(index);
              return (
                <div
                  key={index}
                  onClick={() => handleOptionSelect(index)}
                  className={`
                    flex items-center p-4 border rounded-lg cursor-pointer transition-all duration-200
                    ${isSelected ? 'border-indigo-600 bg-indigo-50 shadow-md' : 'border-gray-200 hover:border-gray-400'}
                  `}
                >
                  <span className={`flex items-center justify-center w-8 h-8 rounded-full font-bold mr-4
                    ${isSelected ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-600'}
                  `}>
                    {index + 1}
                  </span>
                  <span className="font-medium text-gray-800">{option.text}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Submit button section. */}
        <div className="text-center mt-8">
          <button
            onClick={() => onSubmitAnswer(selectedIndices)}
            // The button is always enabled, allowing students to submit without selecting an answer if they choose.
            className={`
              px-12 py-3 rounded-lg text-white font-semibold text-lg
              bg-gradient-to-r from-purple-600 to-indigo-600
              hover:from-purple-700 hover:to-indigo-700 transition-all duration-200
              shadow-lg hover:shadow-xl
            `}
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnsweringView;