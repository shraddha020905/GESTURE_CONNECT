import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navigation from '../components/Navigation';
import GestureVisualization from '../components/GestureVisualization';

/**
 * LearnSigns Component
 * 
 * This page allows non-sign users to search for sign language gestures
 * and learn their meanings with example images/videos and pronunciation.
 */
const LearnSigns = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [allGestures, setAllGestures] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false); // Voice toggle for instructions - OFF by default
  const [selectedGesture, setSelectedGesture] = useState(null); // Currently selected gesture for detailed view
  const voiceEnabledRef = useRef(false); // Ref for immediate voice state checks

  // Default gesture database with example data and instructions
  const defaultGestures = [
    {
      id: 1,
      name: 'Hello',
      meaning: 'A greeting used to say hello or welcome someone',
      category: 'Greetings',
      exampleImage: '👋',
      pronunciation: 'Hello',
      instructions: [
        'Start with your hand open and all fingers extended',
        'Raise your hand to about shoulder height',
        'Move your hand from side to side in a waving motion',
        'Keep your palm facing forward',
        'This gesture is used to greet someone or say hello'
      ],
      instructionText: 'To make the Hello gesture, start with your hand open and all five fingers extended. Raise your hand to about shoulder height and move it from side to side in a gentle waving motion, keeping your palm facing forward. This is a friendly greeting gesture.'
    },
    {
      id: 2,
      name: 'Thank You',
      meaning: 'An expression of gratitude',
      category: 'Common Phrases',
      exampleImage: '🙏',
      pronunciation: 'Thank You',
      instructions: [
        'Start with your hand open, palm facing up',
        'Move your hand forward and slightly upward',
        'Keep all fingers extended',
        'You can also touch your chin with your fingertips and move forward',
        'This shows appreciation and gratitude'
      ],
      instructionText: 'To make the Thank You gesture, start with your hand open and your palm facing up. Move your hand forward and slightly upward in a smooth motion, keeping all fingers extended. Alternatively, touch your chin with your fingertips and move your hand forward. This gesture expresses gratitude and appreciation.'
    },
    {
      id: 3,
      name: 'Please',
      meaning: 'A polite request',
      category: 'Common Phrases',
      exampleImage: '🤲',
      pronunciation: 'Please',
      instructions: [
        'Place your open hand on your chest',
        'Move your hand in a circular motion',
        'Keep your palm facing your body',
        'Make 2-3 circular motions',
        'This shows politeness when making a request'
      ],
      instructionText: 'To make the Please gesture, place your open hand flat on your chest with your palm facing your body. Move your hand in a gentle circular motion, making 2-3 circles. Keep your fingers together and your palm flat. This gesture is used to make polite requests.'
    },
    {
      id: 4,
      name: 'Yes',
      meaning: 'An affirmative response',
      category: 'Common Phrases',
      exampleImage: '👍',
      pronunciation: 'Yes',
      instructions: [
        'Make a fist with your hand',
        'Extend your thumb upward',
        'Keep other fingers closed',
        'Move your thumb up and down slightly',
        'This indicates agreement or affirmation'
      ],
      instructionText: 'To make the Yes gesture, make a fist with your hand and extend your thumb upward. Keep all other fingers closed. You can move your thumb up and down slightly to emphasize. This gesture indicates agreement, approval, or a positive response.'
    },
    {
      id: 5,
      name: 'No',
      meaning: 'A negative response',
      category: 'Common Phrases',
      exampleImage: '👎',
      pronunciation: 'No',
      instructions: [
        'Make a fist with your hand',
        'Extend your thumb downward',
        'Keep other fingers closed',
        'Point your thumb toward the ground',
        'This indicates disagreement or refusal'
      ],
      instructionText: 'To make the No gesture, make a fist with your hand and extend your thumb downward, pointing it toward the ground. Keep all other fingers closed. This gesture indicates disagreement, disapproval, or a negative response.'
    },
    {
      id: 6,
      name: 'Help Me',
      meaning: 'A request for assistance',
      category: 'Emergency',
      exampleImage: '🆘',
      pronunciation: 'Help Me',
      instructions: [
        'Place one hand flat on top of the other',
        'Both palms should face upward',
        'Raise both hands together',
        'Move them forward slightly',
        'This signals that you need assistance'
      ],
      instructionText: 'To make the Help Me gesture, place one hand flat on top of the other with both palms facing upward. Raise both hands together and move them forward slightly. This gesture clearly signals that you need assistance or help.'
    },
    {
      id: 7,
      name: 'Hungry',
      meaning: 'Feeling the need for food',
      category: 'Needs',
      exampleImage: '🍽️',
      pronunciation: 'Hungry',
      instructions: [
        'Make a fist with your hand',
        'Touch your thumb to your index finger',
        'Bring your hand to your mouth',
        'Move your hand away from your mouth',
        'This indicates you want food'
      ],
      instructionText: 'To make the Hungry gesture, make a fist and touch your thumb to your index finger, creating a pinching motion. Bring your hand to your mouth and then move it away. This gesture indicates that you are hungry and want food.'
    },
    {
      id: 8,
      name: 'Thirsty',
      meaning: 'Feeling the need for water',
      category: 'Needs',
      exampleImage: '💧',
      pronunciation: 'Thirsty'
    },
    {
      id: 9,
      name: 'Call Me',
      meaning: 'A request to call or contact',
      category: 'Communication',
      exampleImage: '📞',
      pronunciation: 'Call Me',
      instructions: [
        'Extend your thumb and pinky finger',
        'Keep your middle, ring, and index fingers closed',
        'Hold your hand near your ear',
        'Move your thumb and pinky slightly',
        'This mimics holding a phone'
      ],
      instructionText: 'To make the Call Me gesture, extend your thumb and pinky finger while keeping your middle, ring, and index fingers closed. Hold your hand near your ear with your thumb pointing toward your ear and pinky toward your mouth. This mimics holding a phone and indicates you want someone to call you.'
    },
    {
      id: 10,
      name: 'I Love You',
      meaning: 'An expression of love',
      category: 'Emotions',
      exampleImage: '🤟',
      pronunciation: 'I Love You',
      instructions: [
        'Extend your thumb, index finger, and pinky',
        'Keep your middle and ring fingers closed',
        'Hold your hand with palm facing forward',
        'The thumb, index, and pinky form the letters I, L, Y',
        'This is a universal sign of love'
      ],
      instructionText: 'To make the I Love You gesture, extend your thumb, index finger, and pinky finger while keeping your middle and ring fingers closed. Hold your hand with your palm facing forward. The extended fingers form the letters I, L, and Y, which stand for "I Love You".'
    },
    {
      id: 11,
      name: 'Sorry',
      meaning: 'An apology',
      category: 'Common Phrases',
      exampleImage: '🙇',
      pronunciation: 'Sorry',
      instructions: [
        'Make a fist with your hand',
        'Place your fist on your chest',
        'Move your fist in a circular motion',
        'Make 2-3 circles on your chest',
        'This shows you are apologizing'
      ],
      instructionText: 'To make the Sorry gesture, make a fist with your hand and place it on your chest. Move your fist in a gentle circular motion, making 2-3 circles. This gesture expresses an apology or that you are sorry for something.'
    },
    {
      id: 12,
      name: 'Peace',
      meaning: 'A sign for peace or victory',
      category: 'Symbols',
      exampleImage: '✌️',
      pronunciation: 'Peace',
      instructions: [
        'Extend your index and middle fingers',
        'Keep your thumb, ring, and pinky fingers closed',
        'Hold your hand with palm facing forward',
        'Spread your index and middle fingers apart',
        'This forms the peace or victory sign'
      ],
      instructionText: 'To make the Peace gesture, extend your index and middle fingers while keeping your thumb, ring, and pinky fingers closed. Hold your hand with your palm facing forward and spread your index and middle fingers apart to form a V shape. This is the universal peace or victory sign.'
    },
    {
      id: 13,
      name: 'OK',
      meaning: 'An affirmation or agreement',
      category: 'Common Phrases',
      exampleImage: '👌',
      pronunciation: 'OK',
      instructions: [
        'Touch your thumb and index finger together',
        'Form a circle with these two fingers',
        'Keep your other fingers extended',
        'Hold your hand with palm facing forward',
        'This indicates everything is okay'
      ],
      instructionText: 'To make the OK gesture, touch your thumb and index finger together to form a circle. Keep your middle, ring, and pinky fingers extended. Hold your hand with your palm facing forward. This gesture indicates that everything is okay, good, or acceptable.'
    },
    {
      id: 14,
      name: 'Thumbs Up',
      meaning: 'Approval or agreement',
      category: 'Common Phrases',
      exampleImage: '👍',
      pronunciation: 'Thumbs Up',
      instructions: [
        'Make a fist with your hand',
        'Extend your thumb upward',
        'Keep all other fingers closed',
        'Point your thumb toward the sky',
        'This shows approval or agreement'
      ],
      instructionText: 'To make the Thumbs Up gesture, make a fist with your hand and extend your thumb upward, pointing it toward the sky. Keep all other fingers closed. This is a universal gesture showing approval, agreement, or that something is good.'
    },
    {
      id: 15,
      name: 'Thumbs Down',
      meaning: 'Disapproval or disagreement',
      category: 'Common Phrases',
      exampleImage: '👎',
      pronunciation: 'Thumbs Down',
      instructions: [
        'Make a fist with your hand',
        'Extend your thumb downward',
        'Keep all other fingers closed',
        'Point your thumb toward the ground',
        'This shows disapproval or disagreement'
      ],
      instructionText: 'To make the Thumbs Down gesture, make a fist with your hand and extend your thumb downward, pointing it toward the ground. Keep all other fingers closed. This gesture indicates disapproval, disagreement, or that something is not good.'
    }
  ];

  // Keep ref in sync with state
  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
  }, [voiceEnabled]);

  // Load gestures from backend or use defaults
  useEffect(() => {
    loadGestures();
  }, []);

  /**
   * Load gestures from backend API
   */
  const loadGestures = async () => {
    setIsLoading(true);
    try {
      // Try to fetch custom gestures from backend
      const response = await axios.get('http://localhost:5000/api/gestures');
      if (response.data && response.data.length > 0) {
        // Merge custom gestures with defaults
        setAllGestures([...defaultGestures, ...response.data]);
      } else {
        setAllGestures(defaultGestures);
      }
    } catch (error) {
      console.log('Using default gestures:', error.message);
      // If backend is not available, use default gestures
      setAllGestures(defaultGestures);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle search input
   */
  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);

    if (query.trim() === '') {
      setSearchResults([]);
      return;
    }

    // Filter gestures by name, meaning, or category
    const filtered = allGestures.filter(gesture =>
      gesture.name.toLowerCase().includes(query) ||
      gesture.meaning.toLowerCase().includes(query) ||
      gesture.category.toLowerCase().includes(query)
    );

    setSearchResults(filtered);
  };

  /**
   * Stop all voice output
   */
  const stopVoice = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      console.log('🔇 Voice stopped in Learn Signs');
    }
  };

  /**
   * Speak text using Web Speech API
   */
  const speakText = (text) => {
    if (!voiceEnabledRef.current) {
      return;
    }
    
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.75;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      window.speechSynthesis.speak(utterance);
    } else {
      console.warn('Speech synthesis is not supported in your browser');
    }
  };

  /**
   * Speak the pronunciation using Web Speech API
   */
  const speakPronunciation = (text) => {
    speakText(text);
  };

  /**
   * Speak instructions for a gesture
   */
  const speakInstructions = (gesture) => {
    if (!voiceEnabledRef.current || !gesture) return;
    
    const fullText = `${gesture.name}. ${gesture.instructionText || gesture.meaning}. ${gesture.instructions ? gesture.instructions.join('. ') : ''}`;
    speakText(fullText);
  };

  /**
   * Handle gesture selection - show detailed view and speak instructions
   */
  const handleGestureSelect = (gesture) => {
    setSelectedGesture(gesture);
    if (voiceEnabledRef.current) {
      // Small delay to ensure UI updates
      setTimeout(() => {
        speakInstructions(gesture);
      }, 300);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Navigation */}
        <Navigation />

        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                📚 Learn Signs
              </h1>
              <p className="text-gray-600 mt-1">
                Search and learn sign language gestures with step-by-step instructions
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  const newVoiceState = !voiceEnabled;
                  setVoiceEnabled(newVoiceState);
                  voiceEnabledRef.current = newVoiceState;
                  if (!newVoiceState) {
                    stopVoice();
                  }
                }}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${
                  voiceEnabled
                    ? 'bg-green-500 text-white hover:bg-green-600'
                    : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
                }`}
                title={voiceEnabled ? 'Click to mute voice instructions' : 'Click to enable voice instructions'}
              >
                {voiceEnabled ? (
                  <>
                    <span>🔊</span>
                    <span>Voice On</span>
                  </>
                ) : (
                  <>
                    <span>🔇</span>
                    <span>Voice Off</span>
                  </>
                )}
              </button>
              <button
                onClick={stopVoice}
                className="px-4 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-colors flex items-center gap-2"
                title="Stop current voice output"
              >
                <span>⏹️</span>
                <span>Stop</span>
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex gap-4">
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Search for gestures (e.g., 'Hello', 'Help', 'Hungry')..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
            />
            <button
              onClick={() => {
                setSearchQuery('');
                setSearchResults([]);
              }}
              className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors font-semibold"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Search Results */}
        {isLoading ? (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <div className="text-4xl mb-4">⏳</div>
            <p className="text-gray-600">Loading gestures...</p>
          </div>
        ) : searchQuery.trim() !== '' ? (
          <div className="space-y-4">
            {searchResults.length > 0 ? (
              <>
                <div className="text-lg font-semibold text-gray-700 mb-4">
                  Found {searchResults.length} result(s) for "{searchQuery}"
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {searchResults.map((gesture) => (
                    <div
                      key={gesture.id}
                      className={`bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-all cursor-pointer ${
                        selectedGesture?.id === gesture.id ? 'ring-4 ring-indigo-500' : ''
                      }`}
                      onClick={() => handleGestureSelect(gesture)}
                    >
                      <div className="text-center mb-4">
                        {/* Gesture Visualization */}
                        <div className="mb-3 h-32 flex items-center justify-center">
                          <GestureVisualization gestureName={gesture.name} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">
                          {gesture.name}
                        </h3>
                        <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm font-semibold">
                          {gesture.category}
                        </span>
                      </div>
                      <div className="mb-4">
                        <p className="text-gray-600 text-sm leading-relaxed mb-2">
                          <strong>Meaning:</strong> {gesture.meaning}
                        </p>
                        {gesture.instructionText && (
                          <p className="text-gray-500 text-xs italic">
                            Click to see step-by-step instructions
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            speakPronunciation(gesture.pronunciation);
                          }}
                          className="flex-1 px-3 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-1 text-sm"
                        >
                          <span>🔊</span>
                          <span>Pronounce</span>
                        </button>
                        {gesture.instructions && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleGestureSelect(gesture);
                            }}
                            className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-1 text-sm"
                          >
                            <span>📖</span>
                            <span>Learn</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Detailed Instructions Panel */}
                {selectedGesture && (
                  <div className="mt-6 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg shadow-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">
                          How to Make: {selectedGesture.name}
                        </h3>
                        <p className="text-gray-600 mb-4">
                          {selectedGesture.instructionText || selectedGesture.meaning}
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedGesture(null)}
                        className="px-3 py-1 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors text-sm"
                      >
                        ✕ Close
                      </button>
                    </div>
                    
                    {selectedGesture.instructions && (
                      <div className="bg-white rounded-lg p-4 mb-4">
                        <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                          <span>📝</span>
                          <span>Step-by-Step Instructions:</span>
                        </h4>
                        <ol className="list-decimal list-inside space-y-2">
                          {selectedGesture.instructions.map((step, index) => (
                            <li key={index} className="text-gray-700 text-sm leading-relaxed">
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                    
                    <div className="flex gap-3">
                      <button
                        onClick={() => speakInstructions(selectedGesture)}
                        disabled={!voiceEnabled}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors flex items-center gap-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
                      >
                        <span>🔊</span>
                        <span>Hear Instructions</span>
                      </button>
                      <button
                        onClick={() => speakPronunciation(selectedGesture.pronunciation)}
                        disabled={!voiceEnabled}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center gap-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
                      >
                        <span>🔊</span>
                        <span>Hear Pronunciation</span>
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                <div className="text-4xl mb-4">🔍</div>
                <p className="text-gray-600 text-lg">
                  No gestures found for "{searchQuery}"
                </p>
                <p className="text-gray-500 text-sm mt-2">
                  Try searching for: Hello, Thank You, Help Me, Hungry, etc.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <div className="text-4xl mb-4">🔍</div>
            <p className="text-gray-600 text-lg mb-4">
              Start typing to search for sign language gestures
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              {defaultGestures.slice(0, 8).map((gesture) => (
                <div
                  key={gesture.id}
                  className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => {
                    setSearchQuery(gesture.name);
                    setSearchResults([gesture]);
                  }}
                >
                  <div className="h-20 mb-2 flex items-center justify-center">
                    <GestureVisualization gestureName={gesture.name} />
                  </div>
                  <div className="text-sm font-semibold text-gray-800">
                    {gesture.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LearnSigns;

