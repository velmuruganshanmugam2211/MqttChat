
import { Hash, Wifi, WifiOff } from "lucide-react";

export default function ChatHeader({
  topic,
  connected,
  brokerStatus,
}) {
  const online = connected && brokerStatus === "connected";

  return (
    <header className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-5 py-4">
      <div className="flex items-center gap-3">
        <div>
          <h2 className="font-semibold text-white">
            {topic || "Select a topic"}
          </h2>
          <p className="text-xs text-slate-400">MQTT chat room</p>
        </div>
      </div>

      <div className={`flex items-center gap-2 text-xs ${
        online ? "text-green-400" : "text-red-400"
      }`}>
        {online ? <Wifi size={16} /> : <WifiOff size={16} />}
        {online ? "MQTT Connected" : "Disconnected"}
      </div>
    </header>
  );
}
