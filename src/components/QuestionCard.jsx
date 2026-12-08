export default function QuestionCard({ question, picked, onPick }) {
  function buttonClass(answer) {
    if (picked === null) return 'btn btn-outline';
    if (answer === question.correct) return 'btn answer-correct';
    if (answer === picked) return 'btn answer-wrong';
    return 'btn btn-outline';
  }

  return (
    <div className="warmup-question">
      <h2>{question.question}</h2>
      <div className="warmup-answers">
        {question.answers.map(answer => (
          <button
            key={answer}
            type="button"
            className={buttonClass(answer)}
            disabled={picked !== null}
            onClick={() => onPick(answer)}
          >
            {answer}
          </button>
        ))}
      </div>
    </div>
  );
}
