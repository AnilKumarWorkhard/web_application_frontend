import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Home = () => {
  const [meetingId, setMeetingId] = useState("");
  const navigate = useNavigate();

  const createMeeting = async () => {
  const { data } = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/create-meeting`);
    navigate(`/room/${data.meetingId}`);
  };

  const joinMeeting = () => {
    if (meetingId.trim()) navigate(`/room/${meetingId}`);
  };

  return (
    <div className="home">
      <h1>Video Call App</h1>
      <button onClick={createMeeting}>Create Meeting</button>
      <div>
        <input
          type="text"
          placeholder="Enter Meeting ID"
          value={meetingId}
          onChange={(e) => setMeetingId(e.target.value)}
        />
        <button onClick={joinMeeting}>Join Meeting</button>
      </div>
    </div>
  );
};

export default Home;
