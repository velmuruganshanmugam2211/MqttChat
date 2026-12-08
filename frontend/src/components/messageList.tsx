
import { useEffect, useRef } from "react";
import { MessageCircle } from "lucide-react";
import type { ChatMessage } from "../types";

interface MessageListProps {
  messages: ChatMessage[];
  username: string;
}

export default function MessageList({ messages, username }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      {messages.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center">
          <div className="bg-green-50 text-green-600 p-6 rounded-full">
            <MessageCircle size={35} />
          </div>

          <h3 className="font-bold text-xl mt-5">
            Welcome to General Chat
          </h3>

          <p className="text-sm text-slate-400 mt-2">
            Start a conversation with your friends.
          </p>
        </div>
      ) : (
        messages.map((item) => {
          const own = item.username === username;

          return (
            <div
              key={item.id}
              className={`flex gap-3 ${
                own ? "flex-row-reverse" : ""
              }`}
            >
              <div className="w-10 h-10 shrink-0 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold">
                {item.username.charAt(0).toUpperCase()}
              </div>

              <div className={`max-w-[75%] ${own ? "text-right" : ""}`}>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-sm font-bold">
                    {own ? "You" : item.username}
                  </span>

                  <span className="text-xs text-slate-400">
                    {new Date(item.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                <div
                  className={`p-4 rounded-2xl text-sm text-left break-words ${
                    own
                      ? "bg-green-600 text-white rounded-tr-sm"
                      : "bg-white border border-slate-200 text-slate-700 rounded-tl-sm"
                  }`}
                >
                  {item.message}
                </div>
              </div>
            </div>
          );
        })
      )}

      <div ref={bottomRef} />
    </div>
  );
}
