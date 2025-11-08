import React from 'react';

/**
 * GestureVisualization Component
 * 
 * Displays visual representation of sign language gestures
 * using SVG illustrations of hand positions
 */
const GestureVisualization = ({ gestureName }) => {
  // Map gesture names to SVG hand illustrations
  const getGestureSVG = (name) => {
    const gestures = {
      'Hello': (
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Hand palm */}
          <ellipse cx="100" cy="90" rx="35" ry="25" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Wrist */}
          <ellipse cx="100" cy="120" rx="20" ry="15" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Thumb extended */}
          <ellipse cx="75" cy="70" rx="8" ry="12" fill="#FFDBAC" stroke="#333" strokeWidth="2" transform="rotate(-20 75 70)"/>
          <circle cx="75" cy="55" r="6" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Index finger extended */}
          <ellipse cx="100" cy="50" rx="6" ry="25" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          <circle cx="100" cy="25" r="5" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Middle finger extended */}
          <ellipse cx="115" cy="55" rx="6" ry="28" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          <circle cx="115" cy="27" r="5" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Ring finger extended */}
          <ellipse cx="125" cy="60" rx="5" ry="22" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          <circle cx="125" cy="38" r="4" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Pinky extended */}
          <ellipse cx="85" cy="60" rx="4" ry="20" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          <circle cx="85" cy="40" r="4" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Motion lines */}
          <path d="M60 50 L50 50 M60 60 L50 60 M60 70 L50 70" stroke="#4CAF50" strokeWidth="2" opacity="0.6"/>
        </svg>
      ),
      'Thank You': (
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Hand moving forward */}
          <path d="M100 50 L120 60 L130 80 L125 100 L110 110 L90 110 L75 100 L70 80 L80 60 Z" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Fingers extended */}
          <line x1="95" y1="50" x2="95" y2="30" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <line x1="105" y1="50" x2="105" y2="25" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <line x1="115" y1="55" x2="115" y2="30" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <line x1="85" y1="55" x2="85" y2="30" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          {/* Motion arrow */}
          <path d="M130 60 L150 60 L145 55 M150 60 L145 65" stroke="#4CAF50" strokeWidth="2" fill="none"/>
        </svg>
      ),
      'Please': (
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Hand in circular motion */}
          <path d="M100 50 L120 60 L130 80 L125 100 L110 110 L90 110 L75 100 L70 80 L80 60 Z" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Fingers extended */}
          <line x1="95" y1="50" x2="95" y2="30" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <line x1="105" y1="50" x2="105" y2="25" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <line x1="115" y1="55" x2="115" y2="30" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <line x1="85" y1="55" x2="85" y2="30" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          {/* Circular motion */}
          <path d="M100 40 A20 20 0 1 1 100 80" stroke="#4CAF50" strokeWidth="2" fill="none" strokeDasharray="5,5"/>
        </svg>
      ),
      'Yes': (
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Hand with thumb up */}
          <path d="M100 50 L120 60 L130 80 L125 100 L110 110 L90 110 L75 100 L70 80 L80 60 Z" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Thumb up */}
          <line x1="100" y1="50" x2="100" y2="20" stroke="#333" strokeWidth="4" strokeLinecap="round"/>
          <circle cx="100" cy="20" r="8" fill="#333"/>
          {/* Other fingers closed */}
          <line x1="95" y1="50" x2="95" y2="60" stroke="#333" strokeWidth="2"/>
          <line x1="105" y1="50" x2="105" y2="60" stroke="#333" strokeWidth="2"/>
          <line x1="115" y1="55" x2="115" y2="65" stroke="#333" strokeWidth="2"/>
          <line x1="85" y1="55" x2="85" y2="65" stroke="#333" strokeWidth="2"/>
        </svg>
      ),
      'No': (
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Hand with thumb down */}
          <path d="M100 50 L120 60 L130 80 L125 100 L110 110 L90 110 L75 100 L70 80 L80 60 Z" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Thumb down */}
          <line x1="100" y1="50" x2="100" y2="80" stroke="#333" strokeWidth="4" strokeLinecap="round"/>
          <circle cx="100" cy="80" r="8" fill="#333"/>
          {/* Other fingers closed */}
          <line x1="95" y1="50" x2="95" y2="60" stroke="#333" strokeWidth="2"/>
          <line x1="105" y1="50" x2="105" y2="60" stroke="#333" strokeWidth="2"/>
          <line x1="115" y1="55" x2="115" y2="65" stroke="#333" strokeWidth="2"/>
          <line x1="85" y1="55" x2="85" y2="65" stroke="#333" strokeWidth="2"/>
        </svg>
      ),
      'Help Me': (
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Open hand, palm up */}
          <path d="M100 50 L120 60 L130 80 L125 100 L110 110 L90 110 L75 100 L70 80 L80 60 Z" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* All fingers extended */}
          <line x1="95" y1="50" x2="95" y2="25" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <line x1="105" y1="50" x2="105" y2="20" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <line x1="115" y1="55" x2="115" y2="25" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <line x1="85" y1="55" x2="85" y2="25" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <line x1="100" y1="45" x2="100" y2="20" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          {/* Palm lines */}
          <line x1="90" y1="80" x2="110" y2="80" stroke="#333" strokeWidth="1"/>
          <line x1="90" y1="90" x2="110" y2="90" stroke="#333" strokeWidth="1"/>
        </svg>
      ),
      'Hungry': (
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Hand near mouth */}
          <path d="M100 50 L120 60 L130 80 L125 100 L110 110 L90 110 L75 100 L70 80 L80 60 Z" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Thumb and index pinching */}
          <line x1="100" y1="50" x2="105" y2="55" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <circle cx="105" cy="55" r="5" fill="#333"/>
          <circle cx="100" cy="50" r="5" fill="#333"/>
          {/* Other fingers closed */}
          <line x1="115" y1="55" x2="115" y2="65" stroke="#333" strokeWidth="2"/>
          <line x1="85" y1="55" x2="85" y2="65" stroke="#333" strokeWidth="2"/>
          {/* Mouth indicator */}
          <ellipse cx="70" cy="60" rx="8" ry="5" fill="#FF6B6B" opacity="0.5"/>
        </svg>
      ),
      'Call Me': (
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Hand with thumb and pinky extended */}
          <path d="M100 50 L120 60 L130 80 L125 100 L110 110 L90 110 L75 100 L70 80 L80 60 Z" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Thumb extended */}
          <line x1="100" y1="50" x2="100" y2="25" stroke="#333" strokeWidth="4" strokeLinecap="round"/>
          <circle cx="100" cy="25" r="6" fill="#333"/>
          {/* Pinky extended */}
          <line x1="85" y1="55" x2="85" y2="30" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <circle cx="85" cy="30" r="5" fill="#333"/>
          {/* Other fingers closed */}
          <line x1="95" y1="50" x2="95" y2="60" stroke="#333" strokeWidth="2"/>
          <line x1="105" y1="50" x2="105" y2="60" stroke="#333" strokeWidth="2"/>
          <line x1="115" y1="55" x2="115" y2="65" stroke="#333" strokeWidth="2"/>
          {/* Phone shape */}
          <rect x="75" y="25" width="20" height="30" rx="3" fill="#4CAF50" opacity="0.3" stroke="#4CAF50" strokeWidth="2"/>
        </svg>
      ),
      'I Love You': (
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Hand with thumb, index, pinky extended */}
          <path d="M100 50 L120 60 L130 80 L125 100 L110 110 L90 110 L75 100 L70 80 L80 60 Z" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Thumb extended */}
          <line x1="100" y1="50" x2="100" y2="25" stroke="#333" strokeWidth="4" strokeLinecap="round"/>
          <circle cx="100" cy="25" r="6" fill="#333"/>
          {/* Index extended */}
          <line x1="105" y1="50" x2="105" y2="25" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <circle cx="105" cy="25" r="5" fill="#333"/>
          {/* Pinky extended */}
          <line x1="85" y1="55" x2="85" y2="30" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <circle cx="85" cy="30" r="5" fill="#333"/>
          {/* Middle and ring closed */}
          <line x1="115" y1="55" x2="115" y2="65" stroke="#333" strokeWidth="2"/>
          <line x1="95" y1="50" x2="95" y2="60" stroke="#333" strokeWidth="2"/>
          {/* Heart symbol */}
          <path d="M100 20 Q95 15 90 20 Q90 25 100 30 Q110 25 110 20 Q105 15 100 20" fill="#FF6B6B" opacity="0.5"/>
        </svg>
      ),
      'Sorry': (
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Closed fist */}
          <path d="M100 50 L120 60 L130 80 L125 100 L110 110 L90 110 L75 100 L70 80 L80 60 Z" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* All fingers closed */}
          <line x1="95" y1="50" x2="95" y2="60" stroke="#333" strokeWidth="2"/>
          <line x1="105" y1="50" x2="105" y2="60" stroke="#333" strokeWidth="2"/>
          <line x1="115" y1="55" x2="115" y2="65" stroke="#333" strokeWidth="2"/>
          <line x1="85" y1="55" x2="85" y2="65" stroke="#333" strokeWidth="2"/>
          <line x1="100" y1="45" x2="100" y2="55" stroke="#333" strokeWidth="2"/>
          {/* Circular motion indicator */}
          <path d="M100 40 A15 15 0 1 1 100 70" stroke="#4CAF50" strokeWidth="2" fill="none" strokeDasharray="3,3"/>
        </svg>
      ),
      'Peace': (
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Hand with index and middle extended */}
          <path d="M100 50 L120 60 L130 80 L125 100 L110 110 L90 110 L75 100 L70 80 L80 60 Z" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Index finger extended */}
          <line x1="105" y1="50" x2="105" y2="20" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <circle cx="105" cy="20" r="5" fill="#333"/>
          {/* Middle finger extended */}
          <line x1="115" y1="55" x2="115" y2="20" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <circle cx="115" cy="20" r="5" fill="#333"/>
          {/* Other fingers closed */}
          <line x1="95" y1="50" x2="95" y2="60" stroke="#333" strokeWidth="2"/>
          <line x1="85" y1="55" x2="85" y2="65" stroke="#333" strokeWidth="2"/>
          <line x1="100" y1="45" x2="100" y2="55" stroke="#333" strokeWidth="2"/>
        </svg>
      ),
      'OK': (
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Hand with thumb and index forming circle */}
          <path d="M100 50 L120 60 L130 80 L125 100 L110 110 L90 110 L75 100 L70 80 L80 60 Z" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Thumb and index forming circle */}
          <circle cx="102" cy="48" r="8" fill="none" stroke="#333" strokeWidth="3"/>
          <line x1="100" y1="50" x2="104" y2="46" stroke="#333" strokeWidth="2"/>
          <line x1="104" y1="50" x2="100" y2="46" stroke="#333" strokeWidth="2"/>
          {/* Other fingers extended */}
          <line x1="115" y1="55" x2="115" y2="30" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <line x1="85" y1="55" x2="85" y2="30" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
          <line x1="95" y1="50" x2="95" y2="30" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
        </svg>
      ),
      'Thumbs Up': (
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Hand with thumb up */}
          <path d="M100 50 L120 60 L130 80 L125 100 L110 110 L90 110 L75 100 L70 80 L80 60 Z" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Thumb up */}
          <line x1="100" y1="50" x2="100" y2="20" stroke="#333" strokeWidth="5" strokeLinecap="round"/>
          <circle cx="100" cy="20" r="8" fill="#333"/>
          {/* Other fingers closed */}
          <line x1="95" y1="50" x2="95" y2="60" stroke="#333" strokeWidth="2"/>
          <line x1="105" y1="50" x2="105" y2="60" stroke="#333" strokeWidth="2"/>
          <line x1="115" y1="55" x2="115" y2="65" stroke="#333" strokeWidth="2"/>
          <line x1="85" y1="55" x2="85" y2="65" stroke="#333" strokeWidth="2"/>
        </svg>
      ),
      'Thumbs Down': (
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Hand with thumb down */}
          <path d="M100 50 L120 60 L130 80 L125 100 L110 110 L90 110 L75 100 L70 80 L80 60 Z" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
          {/* Thumb down */}
          <line x1="100" y1="50" x2="100" y2="80" stroke="#333" strokeWidth="5" strokeLinecap="round"/>
          <circle cx="100" cy="80" r="8" fill="#333"/>
          {/* Other fingers closed */}
          <line x1="95" y1="50" x2="95" y2="60" stroke="#333" strokeWidth="2"/>
          <line x1="105" y1="50" x2="105" y2="60" stroke="#333" strokeWidth="2"/>
          <line x1="115" y1="55" x2="115" y2="65" stroke="#333" strokeWidth="2"/>
          <line x1="85" y1="55" x2="85" y2="65" stroke="#333" strokeWidth="2"/>
        </svg>
      )
    };

    return gestures[name] || (
      <svg viewBox="0 0 200 200" className="w-full h-full">
        <path d="M100 50 L120 60 L130 80 L125 100 L110 110 L90 110 L75 100 L70 80 L80 60 Z" fill="#FFDBAC" stroke="#333" strokeWidth="2"/>
        <text x="100" y="120" textAnchor="middle" fontSize="16" fill="#666">🤟</text>
      </svg>
    );
  };

  return (
    <div className="w-full h-48 flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg p-4">
      {getGestureSVG(gestureName)}
    </div>
  );
};

export default GestureVisualization;

