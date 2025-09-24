const LoadingSpinner = () => (
  // The layout centers the spinner vertically and horizontally on the screen.
  <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
    {/* This div creates the visual spinner using borders and a spinning animation. */}
    <div className="w-16 h-16 border-8 border-gray-200 border-t-indigo-600 rounded-full animate-spin"></div>
  </div>
);

export default LoadingSpinner;