import { Hash, LogOut, User } from "lucide-react";
import JoinTopic from "../components/joinTopic";
import logo from "../assets/MQTT_logo.png"

export default function Sidebar({
  username,
  topics,
  activeTopic,
  onJoin,
  onSelect,
  onLeave,
  onLogout,
}) {
  return (
    <aside className="flex h-full w-full flex-col border-r border-slate-800 bg-slate-900 md:w-80">
      <div className="flex items-center gap-3 border-b border-slate-800 p-5">
        <div>
          <img src={logo} className="h-10" alt="" />
        </div>

        <div>
          <h1 className="font-bold text-white">MQTT Chat</h1>
          <p className="text-xs text-slate-400">Topic messaging</p>
        </div>
      </div>

      <JoinTopic onJoin={onJoin} />

      <div className="flex-1 overflow-y-auto px-3">
        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Your Topics ({topics.length})
        </p>

        {topics.map((topic) => (
          <div
            key={topic}
            className={`mb-1 flex items-center rounded-lg ${activeTopic === topic
                ? "bg-green-500/15 text-green-400"
                : "text-slate-300 hover:bg-slate-800"
              }`}
          >
            <button
              onClick={() => onSelect(topic)}
              className="flex min-w-0 flex-1 items-center gap-3 p-3 text-left"
            >
              {/* <Hash size={18} /> */}
              <span className="truncate text-sm">{topic}</span>
            </button>

            <button
              onClick={() => onLeave(topic)}
              title="Leave topic"
              className="px-3 text-slate-500 hover:text-red-400"
            >
              ×
            </button>
          </div>
        ))}

        {topics.length === 0 && (
          <p className="px-3 py-5 text-sm text-slate-500">
            No topics joined yet.
          </p>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-slate-800 p-4">
        <div>
          <div className="flex gap-1 items-center" >
            <User className="text-white" size={15} />
            <p className="text-sm font-medium text-white"> {username}</p>
          </div>

          <p className="text-xs text-slate-500">Log Out</p>
        </div>

        <button
          onClick={onLogout}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-red-400"
          title="Logout"
        >
          <LogOut size={19} />
        </button>
      </div>
    </aside>
  );
}
