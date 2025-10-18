import React, { useState } from 'react';
import Room from './Room';

export default function App(){
  const [meetingId, setMeetingId] = useState('');
  const [inRoom, setInRoom] = useState(false);
  const [name, setName] = useState('');

  const createMeeting = async () => {
    const res = await fetch(`${import.meta.env.VITE_SERVER_URL || 'http://localhost:5000'}/api/meetings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    const j = await res.json();
    setMeetingId(j.meetingId);
  };

  const join = () => {
    if (!meetingId) { alert('Enter meeting ID or create one'); return; }
    if (!name) setName('Anon');
    setInRoom(true);
  };

  return (
    <div className="page">
      {!inRoom ? (
        <div className="center-card">
          <h1 className="brand">Meet</h1>
          <p className="muted">Minimal, fast, and private — WebRTC + Socket.IO</p>

          <div className="row">
            <input placeholder="Your name" value={name} onChange={e=>setName(e.target.value)} />
          </div>

          <div className="row">
            <input placeholder="Meeting ID (or create one)" value={meetingId} onChange={e=>setMeetingId(e.target.value)} />
            <button className="ghost" onClick={createMeeting}>Create</button>
          </div>

          <div className="row">
            <button className="primary" onClick={join}>Join Meeting</button>
          </div>

          <div className="info">
            <small>Tip: open this link in another tab to test multiple participants.</small>
          </div>
        </div>
      ) : (
        <Room meetingId={meetingId} name={name || 'Anon'} onLeave={()=>{ setInRoom(false); setMeetingId(''); }} />
      )}
    </div>
  );
}
