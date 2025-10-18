import React, { useEffect, useState } from "react";

const ChatBox = ({ socket, roomId }) => {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    socket.on("receive-message", (data) => {
      setMessages((prev) => [...prev, data]);
    });
  }, [socket]);

  const sendMessage = () => {
    if (message.trim()) {
      socket.emit("send-message", { roomId, message, name: "You" });
      setMessages((prev) => [...prev, { message, name: "You" }]);
      setMessage("");
    }
  };

  return (
    <div className="chatbox">
      <div className="messages">
        {messages.map((m, i) => (
          <p key={i}><b>{m.name}: </b>{m.message}</p>
        ))}
      </div>
      <input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type message..."
      />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
};

export default ChatBox;
