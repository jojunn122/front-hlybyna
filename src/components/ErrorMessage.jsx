export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="warmup-error" role="alert">
      <p>{message}</p>
      <button type="button" className="btn" onClick={onRetry}>Спробувати ще раз</button>
    </div>
  );
}
