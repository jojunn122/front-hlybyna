export default function Score({ correct, total }) {
  return (
    <p className="warmup-score">
      Рахунок: <strong>{correct}</strong> з {total}
    </p>
  );
}
