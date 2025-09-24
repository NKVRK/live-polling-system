import PollResultsDisplay from '../poll/PollResultsDisplay';

/**
 * Renders the view shown to a student after they have submitted their answer.
 * It displays the live results of the poll and a message to wait for the next question.
 * @param {object} pollData - The poll object containing the latest results.
 */
const ResultsView = ({ pollData }) => (
  <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-8">
    <div className="w-full max-w-3xl">
      <h1 className="text-black mb-2 text-xl font-bold">Question</h1>
      {/* Reuses the PollResultsDisplay component to show the poll outcome. */}
      <PollResultsDisplay pollData={pollData} />
      {/* A message indicating the current state of the session. */}
      <p className="text-center mt-8 text-gray-500">Waiting for the next question from the teacher...</p>
    </div>
  </div>
);

export default ResultsView;