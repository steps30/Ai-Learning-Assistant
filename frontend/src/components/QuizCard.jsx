export default function QuizCard({ question, options, correctAnswer }) {
  return (
    <div className="p-4 bg-white/10 rounded-xl mb-4">
      <p className="font-semibold">{question}</p>

      {options.map((opt, i) => (
        <div key={i} className="p-2 bg-gray-800 rounded mt-2">
          {opt}
        </div>
      ))}

      <p className="mt-2 text-green-400">
        Answer: {correctAnswer}
      </p>
    </div>
  );
}