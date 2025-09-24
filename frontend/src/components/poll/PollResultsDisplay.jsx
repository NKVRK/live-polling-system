/**
 * A reusable component to display the results of a poll.
 * It shows the question and a list of options with progress bars indicating the percentage of votes.
 * @param {object} pollData - The poll object, including question, options, and results.
 */
const PollResultsDisplay = ({ pollData }) => {
  return (
    <div className="bg-white rounded-lg shadow-md">
      {/* Displays the poll question in a styled header. */}
      <div className="bg-gray-700 text-white p-4 rounded-tl-lg rounded-tr-lg text-lg font-medium">
        {pollData.question}
      </div>
      {/* Container for the result bars. */}
      <div className="space-y-4 p-8">
        {pollData.options.map((option, index) => (
          <div key={index} className="relative w-full bg-gray-100 rounded-lg">
            {/* Layer 1: The colored progress bar. Its width is dynamically set based on the vote percentage. */}
            <div
              className="absolute top-0 left-0 h-full bg-indigo-500 rounded-lg transition-all duration-500 ease-out flex items-center overflow-hidden whitespace-nowrap"
              style={{ width: `${pollData.results[option.text] || 0}%` }}
            >
              {/* Content inside the colored bar (white text). This is only visible as the bar grows. */}
              <div className="flex items-center w-full px-4">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-white bg-opacity-20 text-white font-bold shrink-0">{index + 1}</span>
                <span className="relative z-10 font-medium text-white pl-4 flex-grow text-left">{option.text}</span>
                <div className="w-20 text-center font-bold text-white shrink-0">{pollData.results[option.text] || 0}%</div>
              </div>
            </div>
            
            {/* Layer 2: The background track. This is always visible and shows the text in gray. */}
            <div className="relative flex items-center w-full h-full px-4 py-3 z-10">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-200 text-gray-700 font-bold shrink-0">{index + 1}</span>
              <span className="font-medium text-gray-800 pl-4 flex-grow text-left">{option.text}</span>
              <div className="w-20 text-center font-bold text-gray-800 shrink-0">{pollData.results[option.text] || 0}%</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PollResultsDisplay;