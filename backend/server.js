import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";
import mqtt from "mqtt";
import { Server } from "socket.io";

dotenv.config();

// Express application
const app = express();
const server = http.createServer(app);

// Configuration
const PORT = process.env.PORT
const FRONTEND_URL =
    process.env.FRONTEND_URL;

const MQTT_URL =
    process.env.MQTT_URL || "mqtt://localhost:1883";

const MQTT_USERNAME = process.env.MQTT_USERNAME;
const MQTT_PASSWORD = process.env.MQTT_PASSWORD;

const CHAT_TOPIC = "chat/general/messages";

// Middleware
app.use(cors({
    origin: FRONTEND_URL,
    methods: ["GET", "POST"],
}));

app.use(express.json());

// Socket.IO setup
const io = new Server(server, {
    cors: {
        origin: FRONTEND_URL,
        methods: ["GET", "POST"],
    },
});

// MQTT connection
const mqttOptions = {
    clientId: `mqtt_chat_backend_${Math.random()
        .toString(16)
        .slice(2, 10)}`,
    clean: true,
    reconnectPeriod: 3000,
};

if (MQTT_USERNAME) {
    mqttOptions.username = MQTT_USERNAME;
}

if (MQTT_PASSWORD) {
    mqttOptions.password = MQTT_PASSWORD;
}

const mqttClient = mqtt.connect(MQTT_URL, mqttOptions);

// MQTT connection events
mqttClient.on("connect", () => {
    console.log("MQTT Broker Connected Successfully");

    mqttClient.subscribe(CHAT_TOPIC, { qos: 1 }, (error) => {
        if (error) {
            console.error("MQTT Subscribe Error:", error.message);
            return;
        }

        console.log(`Subscribed to topic: ${CHAT_TOPIC}`);
    });

    io.emit("broker_status", "connected");
});

mqttClient.on("reconnect", () => {
    console.log("Reconnecting to MQTT Broker...");
    io.emit("broker_status", "connecting");
});

mqttClient.on("offline", () => {
    console.log("MQTT Broker Offline");
    io.emit("broker_status", "disconnected");
});

mqttClient.on("error", (error) => {
    console.error("MQTT Error:", error.message);
    io.emit("broker_status", "disconnected");
});

// Receive messages from MQTT
mqttClient.on("message", (topic, payload) => {
    if (topic !== CHAT_TOPIC) return;

    try {
        const message = JSON.parse(payload.toString());

        console.log("MQTT Message Received:", message);

        // Send message to all connected frontend users
        io.emit("receive_message", message);
    } catch (error) {
        console.error("Invalid MQTT message:", error.message);
    }
});

// API health check
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "MQTT Chat Backend API is running",
        mqtt: mqttClient.connected ? "connected" : "disconnected",
    });
});

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Join an MQTT topic
    socket.on("join_topic", (topic) => {
        const cleanTopic = String(topic || "").trim();

        socket.emit(
            "broker_status",
            mqttClient.connected ? "connected" : "disconnected"
        );

        if (
            !cleanTopic ||
            cleanTopic.length > 100 ||
            cleanTopic.includes("+") ||
            cleanTopic.includes("#")
        ) {
            socket.emit("chat_error", "Invalid chat topic");
            return;
        }

        // Remember the topic for this socket
        socket.join(cleanTopic);

        // Subscribe MQTT broker
        mqttClient.subscribe(cleanTopic, { qos: 1 }, (error) => {
            if (error) {
                socket.emit("chat_error", "Could not join topic");
                return;
            }

            socket.emit("topic_joined", cleanTopic);
            console.log("Joined MQTT topic:", cleanTopic);
        });
    });

    // Publish a message to the selected topic
    socket.on("send_message", (data) => {
        const topic = String(data?.topic || "").trim();
        const username = String(data?.username || "").trim();
        const message = String(data?.message || "").trim();

        if (!topic || !username || !message) return;

        // Only allow sending to a topic this socket joined
        if (!socket.rooms.has(topic)) {
            socket.emit("chat_error", "Join this topic before sending");
            return;
        }

        if (!mqttClient.connected) {
            socket.emit("chat_error", "MQTT broker is disconnected");
            return;
        }

        const chatMessage = {
            id: `${Date.now()}-${Math.random()}`,
            topic,
            username,
            message,
            timestamp: new Date().toISOString()
        };

        mqttClient.publish(
            topic,
            JSON.stringify(chatMessage),
            { qos: 1, retain: false },
            (error) => {
                if (error) {
                    socket.emit("chat_error", "Message sending failed");
                }
            }
        );
    });

    // Leave a topic
    socket.on("leave_topic", (topic) => {
        const cleanTopic = String(topic || "").trim();

        if (!socket.rooms.has(cleanTopic)) return;

        socket.leave(cleanTopic);

        // Note: MQTT subscription cleanup is handled separately
        // when no local users remain subscribed.
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

// Receive MQTT messages and send only to users in that topic
mqttClient.on("message", (topic, payload) => {
    try {
        const chatMessage = JSON.parse(payload.toString());

        io.to(topic).emit("receive_message", chatMessage);
    } catch (error) {
        console.error("Invalid message:", error.message);
    }
});


// Start server
server.listen(PORT, () => {
    console.log(`Backend running at http://localhost:${PORT}`);
});

// Graceful shutdown
process.on("SIGINT", () => {
    console.log("Shutting down backend...");

    mqttClient.end();
    io.close();

    server.close(() => {
        process.exit(0);
    });
});
