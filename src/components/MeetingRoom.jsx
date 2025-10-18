import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import io from "socket.io-client";
import SimplePeer from "simple-peer";
import ChatBox from "./ChatBox";

const socket = io(import.meta.env.VITE_API_BASE_URL || "https://web-application-backend.vercel.app");

const MeetingRoom = () => {
  const { id: roomId } = useParams();
  const [peers, setPeers] = useState([]);
  const [myStream, setMyStream] = useState(null);
  const [videoOn, setVideoOn] = useState(true);
  const [audioOn, setAudioOn] = useState(true);
  const myVideo = useRef();
  const peersRef = useRef([]);

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then((stream) => {
      setMyStream(stream);
      myVideo.current.srcObject = stream;

      socket.emit("join-room", { roomId });

      socket.on("user-joined", ({ socketId }) => {
        const peer = createPeer(socketId, socket.id, stream);
        peersRef.current.push({ peerID: socketId, peer });
        setPeers((users) => [...users, { peerID: socketId, peer }]);
      });

      socket.on("signal", ({ from, signal }) => {
        const item = peersRef.current.find((p) => p.peerID === from);
        if (item) item.peer.signal(signal);
      });
    });
  }, [roomId]);

  function createPeer(userToSignal, callerID, stream) {
    const peer = new SimplePeer({
      initiator: true,
      trickle: false,
      stream,
    });

    peer.on("signal", (signal) => {
      socket.emit("signal", { to: userToSignal, from: callerID, signal });
    });

    return peer;
  }

  const toggleVideo = () => {
    myStream.getVideoTracks()[0].enabled = !videoOn;
    setVideoOn(!videoOn);
  };

  const toggleAudio = () => {
    myStream.getAudioTracks()[0].enabled = !audioOn;
    setAudioOn(!audioOn);
  };

  const shareScreen = async () => {
    const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    const screenTrack = screenStream.getTracks()[0];
    peersRef.current.forEach(({ peer }) => {
      const sender = peer._pc.getSenders().find((s) => s.track.kind === "video");
      sender.replaceTrack(screenTrack);
    });
    screenTrack.onended = () => {
      const camTrack = myStream.getVideoTracks()[0];
      peersRef.current.forEach(({ peer }) => {
        const sender = peer._pc.getSenders().find((s) => s.track.kind === "video");
        sender.replaceTrack(camTrack);
      });
    };
  };

  return (
    <div>
      <h2>Meeting ID: {roomId}</h2>
      <div className="video-container">
        <video playsInline muted ref={myVideo} autoPlay />
        {peers.map(({ peerID, peer }) => (
          <Video key={peerID} peer={peer} />
        ))}
      </div>
      <div className="controls">
        <button onClick={toggleAudio}>{audioOn ? "Mute" : "Unmute"}</button>
        <button onClick={toggleVideo}>{videoOn ? "Stop Video" : "Start Video"}</button>
        <button onClick={shareScreen}>Share Screen</button>
      </div>
      <ChatBox socket={socket} roomId={roomId} />
    </div>
  );
};

const Video = ({ peer }) => {
  const ref = useRef();

  useEffect(() => {
    peer.on("stream", (stream) => {
      ref.current.srcObject = stream;
    });
  }, [peer]);

  return <video playsInline autoPlay ref={ref} />;
};

export default MeetingRoom;
