import React, { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';
import Controls from './components/Controls';
import Chat from './components/Chat';

const SERVER = import.meta.env.VITE_API_BASE_URL || 'https://web-application-backend.vercel.app';

export default function Room({ meetingId, name, onLeave }){
  const localVideoRef = useRef();
  const peersRef = useRef({}); // socketId -> { pc, stream }
  const remoteVideosRef = useRef({}); // socketId -> video element
  const [socket, setSocket] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState([]); // [{id, stream, name}]
  const localStreamRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const s = io(SERVER);
    setSocket(s);

    let mounted = true;

    const initLocal = async () => {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
    };

    initLocal();

    s.on('connect', () => {
      s.emit('join-room', { meetingId, userName: name });
    });

    s.on('all-users', async (others) => {
      // create offer to each existing user
      for (const otherId of others) {
        await createPeerAndOffer(otherId);
      }
    });

    s.on('user-joined', async ({ socketId, userName }) => {
      // a new user joined after us — they will create offers to others; do nothing now except keep track
      // We'll be signalled via 'offer'
      console.log('user joined', socketId, userName);
    });

    s.on('offer', async ({ sdp, from, userName }) => {
      // someone sent an offer -> create answer
      await handleReceiveOffer(sdp, from, userName);
    });

    s.on('answer', async ({ sdp, from }) => {
      // set remote description on the pc
      const peer = peersRef.current[from];
      if (peer && peer.pc) {
        await peer.pc.setRemoteDescription(new RTCSessionDescription(sdp));
      }
    });

    s.on('ice-candidate', async ({ candidate, from }) => {
      const peer = peersRef.current[from];
      if (peer && peer.pc && candidate) {
        try { await peer.pc.addIceCandidate(new RTCIceCandidate(candidate)); } catch (e) { console.warn(e); }
      }
    });

    s.on('chat-message', ({ message, sender, time }) => {
      setMessages(prev => [...prev, { sender, message, time }]);
    });

    s.on('user-left', ({ socketId }) => {
      // remove peer
      removePeer(socketId);
    });

    async function createPeerAndOffer(otherId){
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });

      // data object
      peersRef.current[otherId] = { pc, stream: null };

      // add local tracks
      localStreamRef.current.getTracks().forEach(track => pc.addTrack(track, localStreamRef.current));

      pc.onicecandidate = (e) => {
        if (e.candidate) {
          s.emit('ice-candidate', { to: otherId, candidate: e.candidate, from: s.id });
        }
      };

      pc.ontrack = (e) => {
        // note: multiple tracks can be part of same stream
        const remoteStream = e.streams[0];
        if (!remoteStream) return;
        addRemoteStream(otherId, remoteStream);
      };

      // create offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      s.emit('offer', { to: otherId, sdp: pc.localDescription, from: s.id, userName: name });
    }

    async function handleReceiveOffer(sdp, from, userName){
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });

      peersRef.current[from] = { pc, stream: null };

      // add local tracks
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => pc.addTrack(track, localStreamRef.current));
      }

      pc.onicecandidate = (e) => {
        if (e.candidate) {
          s.emit('ice-candidate', { to: from, candidate: e.candidate, from: s.id });
        }
      };

      pc.ontrack = (e) => {
        const remoteStream = e.streams[0];
        if (!remoteStream) return;
        addRemoteStream(from, remoteStream, userName);
      };

      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      s.emit('answer', { to: from, sdp: pc.localDescription, from: s.id });
    }

    function addRemoteStream(id, stream, userName = 'Guest') {
      // avoid duplicates
      setRemoteStreams(prev => {
        if (prev.some(r => r.id === id)) return prev;
        return [...prev, { id, stream, name: userName }];
      });
    }

    function removePeer(id) {
      const p = peersRef.current[id];
      if (p && p.pc) {
        try { p.pc.close(); } catch(e) {}
      }
      delete peersRef.current[id];
      setRemoteStreams(prev => prev.filter(r => r.id !== id));
    }

    return () => {
      mounted = false;
      if (s) {
        try {
          s.emit('leave-room', { meetingId });
          s.disconnect();
        } catch (e) {}
      }
      // stop tracks
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(t => t.stop());
      }
    };
    // eslint-disable-next-line
  }, []);

  // Controls:
  const toggleMute = () => {
    if (!localStreamRef.current) return;
    localStreamRef.current.getAudioTracks().forEach(t => t.enabled = !t.enabled);
    setMuted(!muted);
  };

  const toggleCamera = () => {
    if (!localStreamRef.current) return;
    localStreamRef.current.getVideoTracks().forEach(t => t.enabled = !t.enabled);
    setCameraOff(!cameraOff);
  };

  const startScreenShare = async () => {
    if (screenSharing) {
      // stop screen share and replace with camera
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      replaceTrackForAllPeers(videoTrack);
      setScreenSharing(false);
      return;
    }
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const screenTrack = screenStream.getVideoTracks()[0];
      // replace outgoing video track with screen
      replaceTrackForAllPeers(screenTrack);
      // when user stops screen sharing, revert
      screenTrack.onended = async () => {
        const camStream = await navigator.mediaDevices.getUserMedia({ video: true });
        const newVideoTrack = camStream.getVideoTracks()[0];
        replaceTrackForAllPeers(newVideoTrack);
        // update local stream
        localStreamRef.current.removeTrack(localStreamRef.current.getVideoTracks()[0]);
        localStreamRef.current.addTrack(newVideoTrack);
        if (localVideoRef.current) localVideoRef.current.srcObject = localStreamRef.current;
        setScreenSharing(false);
      };

      // also update local video preview
      localStreamRef.current.removeTrack(localStreamRef.current.getVideoTracks()[0]);
      localStreamRef.current.addTrack(screenTrack);
      if (localVideoRef.current) localVideoRef.current.srcObject = localStreamRef.current;
      setScreenSharing(true);
    } catch (e) {
      console.warn('Screen share failed', e);
    }
  };

  function replaceTrackForAllPeers(newTrack){
    // replace sender track in each RTCPeerConnection
    Object.entries(peersRef.current).forEach(([otherId, { pc }]) => {
      const senders = pc.getSenders();
      const videoSender = senders.find(s => s.track && s.track.kind === 'video');
      if (videoSender) {
        videoSender.replaceTrack(newTrack).catch(e => console.warn(e));
      } else {
        try { pc.addTrack(newTrack, localStreamRef.current); } catch(e){}
      }
    });
  }

  const sendMessage = (text) => {
    if (!socket) return;
    socket.emit('chat-message', { meetingId, message: text, sender: name || 'Me' });
    setMessages(prev => [...prev, { sender: 'Me', message: text, time: new Date().toISOString() }]);
  };

  const leave = () => {
    // close all peer connections
    Object.values(peersRef.current).forEach(p => p.pc && p.pc.close());
    if (socket) {
      socket.emit('leave-room', { meetingId });
      socket.disconnect();
    }
    // stop media
    if (localStreamRef.current) localStreamRef.current.getTracks().forEach(t => t.stop());
    onLeave();
  };

  return (
    <div className="room-page">
      <div className="left">
        <div className="videos">
          <div className="video-card local">
            <video ref={localVideoRef} autoPlay playsInline muted className="video" />
            <div className="label">{name} (You)</div>
          </div>

          {remoteStreams.map(r => (
            <div key={r.id} className="video-card">
              <RemoteVideo stream={r.stream} />
              <div className="label">{r.name || 'Peer'}</div>
            </div>
          ))}
        </div>

        <Controls
          muted={muted}
          cameraOff={cameraOff}
          screenSharing={screenSharing}
          onToggleMute={toggleMute}
          onToggleCamera={toggleCamera}
          onToggleScreen={startScreenShare}
          onLeave={leave}
        />
      </div>

      <div className="right">
        <div className="header">
          <h3>Meeting: {meetingId}</h3>
          <small>Share this ID to invite others</small>
        </div>

        <Chat messages={messages} onSend={sendMessage} />

      </div>
    </div>
  );
}

function RemoteVideo({ stream }) {
  const ref = useRef();
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream;
  }, [stream]);
  return <video ref={ref} autoPlay playsInline className="video" />;
}
