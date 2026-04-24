export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="spinner-overlay">
      <div className="spinner"></div>
      <span className="spinner-text">{message}</span>
    </div>
  );
}
