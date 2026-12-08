
import { useState } from "react";
import { Plus, Hash } from "lucide-react";

export default function JoinTopic({ onJoin }) {
  const [topic, setTopic] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const value = topic.trim();

    if (!value) return;

    onJoin(value);
    setTopic("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 p-4">
      <div className="relative flex-1">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Enter MQTT topic"
          className="w-full rounded-lg border border-slate-700 bg-slate-800 py-3 pl-5 pr-3 text-sm text-white outline-none focus:border-green-500"
        />
      </div>

      <button
        type="submit"
        className="rounded-lg bg-green-500 px-4 text-white hover:bg-green-600"
        title="Join topic"
      >
        <Plus size={20} />
      </button>
    </form>
  );
}
