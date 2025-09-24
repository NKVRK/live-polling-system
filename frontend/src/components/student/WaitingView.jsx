import Header from '../ui/Header';

/**
 * Renders the view shown to students when no poll is currently active.
 * It informs them to wait for the teacher to start a question.
 */
const WaitingView = () => (
  <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center relative p-4">
    <div className="flex flex-col items-center">
      {/* Displays the application header. */}
      <Header />
      {/* A loading spinner to indicate an active waiting state. */}
      <div className="w-16 h-16 border-8 border-gray-200 border-t-indigo-600 rounded-full animate-spin mb-6"></div>
      {/* Informational text for the student. */}
      <h1 className="text-2xl font-semibold text-gray-800">
        Wait for the teacher to ask questions..
      </h1>
    </div>
  </div>
);

export default WaitingView;