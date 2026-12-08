import { useState } from "react";
import { Send } from "lucide-react";

export default function MessageInput({ onSend, disabled }) {
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!message.trim() || disabled) return;

    onSend(message.trim());
    setMessage("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex gap-3 border-t border-slate-800 bg-slate-900 p-4"
    >
      <input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        disabled={disabled}
        placeholder="Type your message..."
        className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-green-500 disabled:opacity-50"
      />

      <button
        type="submit"
        disabled={disabled || !message.trim()}
        className="rounded-xl bg-green-500 px-5 text-white hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Send size={19} />
      </button>
    </form>
  );
}
