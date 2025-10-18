import React from 'react'
import './Features.css'

const Features = () => {
  const features = [
    {
      icon: '🎥',
      title: 'HD Video Calling',
      description: 'Crystal clear video calls with adaptive quality that adjusts to your internet connection for the best experience.'
    },
    {
      icon: '🔒',
      title: 'End-to-End Encryption',
      description: 'Your conversations are completely private with military-grade encryption protecting every call and message.'
    },
    {
      icon: '👥',
      title: 'Group Video Calls',
      description: 'Connect with up to 50 participants in high-quality group video calls with screen sharing capabilities.'
    },
    {
      icon: '📱',
      title: 'Cross-Platform',
      description: 'Use on any device - desktop, mobile, or tablet. Seamless experience across all your devices.'
    },
    {
      icon: '🎙️',
      title: 'Crystal Clear Audio',
      description: 'Advanced noise cancellation and echo reduction for professional-quality audio in every call.'
    },
    {
      icon: '📋',
      title: 'Screen Sharing',
      description: 'Share your screen, presentations, or specific applications with ease during video calls.'
    }
  ]

  return (
    <section className="features">
      <div className="container">
        <div className="features-header">
          <h2>Powerful Video Chat Features</h2>
          <p>Everything you need for seamless video communication</p>
        </div>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card card">
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Features
