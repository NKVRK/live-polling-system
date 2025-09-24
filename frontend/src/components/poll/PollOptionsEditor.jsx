/**
 * A component that provides an interface for the teacher to create and edit poll options.
 * It allows adding options, changing their text, and marking one as correct.
 * @param {array} options - The current array of option objects.
 * @param {function} setOptions - The state setter function from the parent component.
 */
const PollOptionsEditor = ({ options, setOptions }) => {
  // Adds a new empty option to the list, up to a maximum of 5.
  const handleAddOption = () => {
    if (options.length < 5) {
      setOptions([...options, { text: '', isCorrect: false }]);
    } else {
      alert('Maximum of 5 options allowed.');
    }
  };

  // Updates the text of a specific option.
  const handleOptionTextChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index].text = value;
    setOptions(newOptions);
  };

  // Updates the correctness status of a specific option using radio buttons.
  const handleCorrectnessChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index].isCorrect = value === 'yes';
    setOptions(newOptions);
  };

  return (
    <div className="mb-8">
      <label className="block text-gray-700 font-medium mb-4">Edit Options</label>
      <div className="space-y-4">
        {/* Map over the options array to render an editor for each one. */}
        {options.map((opt, index) => (
          <div key={index} className="flex items-center space-x-4">
            {/* Numbered circle for the option. */}
            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-bold">{index + 1}</span>
            {/* Text input for the option content. */}
            <input
              type="text"
              className="flex-grow px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50"
              placeholder={`Option ${index + 1}`}
              value={opt.text}
              onChange={(e) => handleOptionTextChange(index, e.target.value)}
            />
            {/* Radio buttons to mark the option as correct or not. */}
            <div className="flex items-center space-x-2 text-gray-600">
              <span>Is it Correct?</span>
              <input type="radio" name={`correct-option-${index}`} value="yes" checked={opt.isCorrect} onChange={() => handleCorrectnessChange(index, 'yes')} /> Yes
              <input type="radio" name={`correct-option-${index}`} value="no" checked={!opt.isCorrect} onChange={() => handleCorrectnessChange(index, 'no')} /> No
            </div>
          </div>
        ))}
      </div>
      {/* "Add More option" button, which is hidden when the max number of options is reached. */}
      {options.length < 5 && (
        <button
          onClick={handleAddOption}
          className="mt-4 px-4 py-2 border-2 border-[#7451B6] text-[#7C57C2] rounded-lg hover:border-indigo-500 hover:text-indigo-500 transition-colors"
        >
          + Add More option
        </button>
      )}
    </div>
  );
};

export default PollOptionsEditor;