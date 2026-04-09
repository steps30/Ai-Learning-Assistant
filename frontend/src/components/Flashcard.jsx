export default function Flashcard({ question, answer }) {
  return (
    <div className="p-4 bg-white/10 rounded-xl hover:scale-105 transition">
      <p className="font-semibold">{question}</p>
      <p className="mt-2 text-gray-300">{answer}</p>
    </div>
  );
}