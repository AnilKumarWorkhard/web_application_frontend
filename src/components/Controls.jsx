import React from 'react';

export default function Controls({ muted, cameraOff, screenSharing, onToggleMute, onToggleCamera, onToggleScreen, onLeave }){
  return (
    <div className="controls">
      <button onClick={onToggleMute} className="control">
        {muted ? 'Unmute' : 'Mute'}
      </button>
      <button onClick={onToggleCamera} className="control">
        {cameraOff ? 'Camera On' : 'Camera Off'}
      </button>
      <button onClick={onToggleScreen} className="control">
        {screenSharing ? 'Stop Share' : 'Share Screen'}
      </button>
      <button onClick={onLeave} className="leave">Leave</button>
    </div>
  );
}
