import Header from '../components/ui/Header';

/**
 * A simple, static component displayed to a student who has been removed 
 * from the session by the teacher.
 */
const KickedOutPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      {/* Display the application header/logo. */}
      <Header />
      {/* Main title indicating the user has been kicked. */}
      <h1 className="text-4xl font-bold text-gray-900 mb-2 text-center">
        You've been Kicked out !
      </h1>
      {/* Informative text explaining the situation. */}
      <p className="text-gray-600 text-lg text-center max-w-lg">
        Looks like the teacher has removed you from the poll system. Please
        Try again sometime.
      </p>
    </div>
  );
};

export default KickedOutPage;