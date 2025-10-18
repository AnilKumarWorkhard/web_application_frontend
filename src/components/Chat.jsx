import React, { useState } from 'react';

export default function Chat({ messages, onSend }) {
  const [text, setText] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text.trim());
    setText('');
  };
  return (
    <div className="chat">
      <div className="chat-messages">
        {messages.map((m, i) => (
          <div key={i} className="chat-msg">
            <div className="chat-meta"><strong>{m.sender}</strong> <small>{new Date(m.time).toLocaleTimeString()}</small></div>
            <div>{m.message}</div>
          </div>
        ))}
      </div>
      <form className="chat-input" onSubmit={submit}>
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Write a message..." />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}
