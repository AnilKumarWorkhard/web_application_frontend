import React from 'react'
import './Hero.css'
import { useNavigate } from 'react-router-dom'

const Hero = () => {
  const navigate = useNavigate();
  return (
    <section className="hero">
        <div className="logo">
            <h2  className="logo">VideoChat Pro</h2>
          </div>
         
      <div className="container">
        <div className="hero-content">
          <div className="hero-text">
            <h1>Connect Face-to-Face with Anyone, Anywhere</h1>
            <p>Experience crystal-clear video calls with our secure, reliable video chat platform. Connect with friends, family, and colleagues instantly.</p>
            <div className="hero-buttons" style={{display:'flex',alignItems:'center',justifyContent:'center'}}>
              <button onClick={()=>navigate('/room')} className="btn video-chat-btn">
                <span className="btn-icon">🎥</span>
                Start Video Chat
              </button>
            </div>
          </div>
          <div className="hero-image">
            <div className="hero-graphic">
              <img 
                src="https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=500&h=300&fit=crop&crop=center" 
                alt="Video Call" 
                className="floating-image image-1"
              />
              <img 
                src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=400&fit=crop&crop=center" 
                alt="People Video Chatting" 
                className="floating-image image-2"
              />
              <img 
                src="https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=450&h=300&fit=crop&crop=center" 
                alt="Online Meeting" 
                className="floating-image image-3"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
