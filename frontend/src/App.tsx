
import { useEffect, useState } from "react";
import Login from "./components/login";
import Sidebar from "./components/sidebar";
import ChatHeader from "./components/chatheader";
import MessageList from "./components/messageList";
import MessageInput from "./components/messageInput";
import { socket } from "./service/socket";
import logo from "../src/assets/MQTT_logo.png"

export default function App() {
  const [username, setUsername] = useState(
    localStorage.getItem("mqtt_username") || ""
  );

  const [topics, setTopics] = useState([]);
  const [activeTopic, setActiveTopic] = useState("");
  const [messages, setMessages] = useState({});
  const [connected, setConnected] = useState(socket.connected);
  const [brokerStatus, setBrokerStatus] = useState("disconnected");

  useEffect(() => {
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    const onBrokerStatus = (status) => {
      setBrokerStatus(status);
    };

    const onTopicJoined = (topic) => {
      setTopics((prev) =>
        prev.includes(topic) ? prev : [...prev, topic]
      );

      setActiveTopic(topic);
    };

    const onReceiveMessage = (data) => {
      setMessages((prev) => {
        const current = prev[data.topic] || [];

        // Avoid duplicate messages if QoS 1 delivers a duplicate
        if (current.some((item) => item.id === data.id)) {
          return prev;
        }

        return {
          ...prev,
          [data.topic]: [...current, data],
        };
      });
    };

    const onChatError = (error) => {
      alert(error);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("broker_status", onBrokerStatus);
    socket.on("topic_joined", onTopicJoined);
    socket.on("receive_message", onReceiveMessage);
    socket.on("chat_error", onChatError);

    setConnected(socket.connected);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("broker_status", onBrokerStatus);
      socket.off("topic_joined", onTopicJoined);
      socket.off("receive_message", onReceiveMessage);
      socket.off("chat_error", onChatError);
    };
  }, []);

  const handleLogin = (name) => {
    localStorage.setItem("mqtt_username", name);
    setUsername(name);
  };

  const joinTopic = (topic) => {

    if (topics.includes(topic)) {
      setActiveTopic(topic);
      return;
    }

    socket.emit("join_topic", topic);
  };

  const leaveTopic = (topic) => {
    socket.emit("leave_topic", topic);

    setTopics((prev) => prev.filter((item) => item !== topic));

    setMessages((prev) => {
      const updated = { ...prev };
      delete updated[topic];
      return updated;
    });

    if (activeTopic === topic) {
      const remaining = topics.filter((item) => item !== topic);
      setActiveTopic(remaining[0] || "");
    }
  };

  const sendMessage = (message) => {
    if (!activeTopic) return;

    socket.emit("send_message", {
      topic: activeTopic,
      username,
      message,
    });
  };

  const logout = () => {
    topics.forEach((topic) => {
      socket.emit("leave_topic", topic);
    });

    localStorage.removeItem("mqtt_username");
    setUsername("");
    setTopics([]);
    setMessages({});
    setActiveTopic("");
  };

  if (!username) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-950 md:flex-row">
      <div className="h-[42%] shrink-0 md:h-full">
        <Sidebar
          username={username}
          topics={topics}
          activeTopic={activeTopic}
          onJoin={joinTopic}
          onSelect={setActiveTopic}
          onLeave={leaveTopic}
          onLogout={logout}
        />
      </div>

      <main className="flex min-h-0 flex-1 flex-col">
        <ChatHeader
          topic={activeTopic}
          connected={connected}
          brokerStatus={brokerStatus}
        />

        {activeTopic ? (
          <>
            <MessageList
              messages={messages[activeTopic] || []}
              username={username}
            />

            <MessageInput
              onSend={sendMessage}
              disabled={!connected || brokerStatus !== "connected"}
            />
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center p-5 text-center">
            <div>
              <div className="flex gap-3 items-center justify-center">
                <img className="w-10" src={logo} alt="" />
                <h2 className="text-xl font-semibold text-white">
                  Welcome to MQTT Chat
                </h2>
              </div>
              <p className="mt-2 text-sm text-slate-400">
                Enter a topic on the left to join a chat room.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
