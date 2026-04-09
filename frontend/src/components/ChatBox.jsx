export default function ChatBox({ answer }) {
  return (
    <div className="mt-4 p-4 bg-white/10 rounded-xl">
      <p className="text-gray-200">{answer}</p>
    </div>
  );
}