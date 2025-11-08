import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navigation from '../components/Navigation';

const ChildDashboard = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const navigate = useNavigate();
  const [isStreaming, setIsStreaming] = useState(false);
  const [detectedGesture, setDetectedGesture] = useState('');
  const [detectedText, setDetectedText] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [error, setError] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(true); // Voice toggle state
  const streamRef = useRef(null);
  const animationFrameRef = useRef(null);
  const handsRef = useRef(null);
  const cameraRef = useRef(null);
  const lastGestureTimeRef = useRef(0);
  const lastDetectedTextRef = useRef('');
  const voiceEnabledRef = useRef(true); // Keep ref in sync with state for immediate checks

  // Keep ref in sync with state
  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
  }, [voiceEnabled]);

  // Text-to-speech using Web Speech API
  const speakText = useCallback((text) => {
    // Check if voice is enabled first
    if (!voiceEnabledRef.current) {
      console.log('Voice is disabled - not speaking:', text);
      return;
    }
    
    // Don't speak empty or invalid text
    if (!text || text.trim() === '' || 
        text === 'Unknown gesture' || 
        text === 'No gesture detected' ||
        text === 'Unknown' ||
        text === 'No gesture') {
      console.log('Skipping speech for invalid text:', text);
      return;
    }
    
    if ('speechSynthesis' in window) {
      try {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 0.8;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        // Add event handlers for debugging
        utterance.onstart = () => {
          console.log('✅ Speech started:', text);
        };
        
        utterance.onend = () => {
          console.log('✅ Speech ended:', text);
        };
        
        utterance.onerror = (event) => {
          console.error('❌ Speech synthesis error:', event.error, event.type);
        };
        
        console.log('🔊 Attempting to speak:', text);
        window.speechSynthesis.speak(utterance);
        
        // Check if speech is actually speaking
        setTimeout(() => {
          if (window.speechSynthesis.speaking) {
            console.log('✅ Speech is speaking');
          } else {
            console.warn('⚠️ Speech may not have started');
          }
        }, 100);
      } catch (error) {
        console.error('❌ Error in speakText:', error);
      }
    } else {
      console.error('❌ Speech synthesis not supported in this browser');
    }
  }, []);

  // Classify gesture using backend API
  const classifyGesture = useCallback(async (landmarks) => {
    try {
      const response = await axios.post('http://localhost:5000/api/process-gesture', {
        landmarks: [landmarks]
      });

      if (response.data && response.data.gesture) {
        const newGesture = response.data.gesture;
        const newText = response.data.text;
        const newConfidence = response.data.confidence || 0;

        // List of gestures that should NOT be spoken (but text will still show)
        const silentGestures = [
          'Unknown',
          'Unknown gesture',
          'No gesture',
          'No gesture detected'
        ];

        // Always show text if gesture is detected (even if low confidence or "Unknown")
        // Only filter out "No gesture detected" from display
        const shouldShowText = newText !== 'No gesture detected' && 
                              newText !== 'No gesture' &&
                              newGesture !== 'No gesture' &&
                              newGesture !== 'Unknown';

        // Always update display if we have a valid gesture
        if (shouldShowText || newConfidence > 0.3) {
          console.log('Gesture detected:', newText, 'Confidence:', newConfidence);

          // Always update text display when gesture changes
          if (newText !== lastDetectedTextRef.current) {
            lastDetectedTextRef.current = newText;
            setDetectedGesture(newGesture);
            setDetectedText(newText);
            setConfidence(newConfidence);

            // Only speak if:
            // 1. Voice is enabled (check ref for immediate state)
            // 2. Gesture is not in silent list
            // 3. Confidence is good (> 0.5)
            const shouldSpeak = voiceEnabledRef.current && 
                               !silentGestures.includes(newGesture) && 
                               !silentGestures.includes(newText) &&
                               newConfidence > 0.5;

            if (shouldSpeak) {
              console.log('Speaking:', newText);
              speakText(newText);
            } else {
              console.log('Not speaking:', newText, '(voice:', voiceEnabledRef.current, ', confidence:', newConfidence, ')');
            }
          } else {
            // Update display without speaking (same gesture)
            setDetectedGesture(newGesture);
            setDetectedText(newText);
            setConfidence(newConfidence);
          }
        } else {
          // No valid gesture - clear display
          if (newText !== lastDetectedTextRef.current) {
            console.log('No gesture detected, clearing display');
            setDetectedGesture('');
            setDetectedText('');
            setConfidence(0);
            lastDetectedTextRef.current = '';
          }
        }
      }
    } catch (err) {
      console.error('Error classifying gesture:', err);
    }
  }, [speakText, voiceEnabled]);

  // Process Mediapipe results
  const onMediapipeResults = useCallback((results) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) {
      console.log('Canvas or video not ready');
      return;
    }

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw video frame first
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Check if hands are detected
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      console.log(`Drawing landmarks for ${results.multiHandLandmarks.length} hand(s)`);
      // Process first hand
      const landmarks = results.multiHandLandmarks[0];
      
      // Draw landmarks (red dots) - make them more visible
      ctx.fillStyle = '#FF0000'; // Bright red
      ctx.strokeStyle = '#8B0000'; // Dark red
      ctx.lineWidth = 2;
      landmarks.forEach((landmark, index) => {
        const x = landmark.x * canvas.width;
        const y = landmark.y * canvas.height;
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, 2 * Math.PI); // Larger dots
        ctx.fill();
        ctx.stroke();
        // Optional: log first few landmarks for debugging
        if (index < 3) {
          console.log(`Landmark ${index}: x=${x.toFixed(0)}, y=${y.toFixed(0)}`);
        }
      });

      // Draw connections (green lines) - make them more visible
      ctx.strokeStyle = '#00FF00'; // Bright green
      ctx.lineWidth = 4; // Thicker lines
      
      const connections = [
        // Thumb
        [0, 1], [1, 2], [2, 3], [3, 4],
        // Index finger
        [0, 5], [5, 6], [6, 7], [7, 8],
        // Middle finger
        [0, 9], [9, 10], [10, 11], [11, 12],
        // Ring finger
        [0, 13], [13, 14], [14, 15], [15, 16],
        // Pinky
        [0, 17], [17, 18], [18, 19], [19, 20],
        // Base connections
        [5, 9], [9, 13], [13, 17]
      ];

      connections.forEach(([start, end]) => {
        if (landmarks[start] && landmarks[end]) {
          const startX = landmarks[start].x * canvas.width;
          const startY = landmarks[start].y * canvas.height;
          const endX = landmarks[end].x * canvas.width;
          const endY = landmarks[end].y * canvas.height;
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.lineTo(endX, endY);
          ctx.stroke();
        }
      });

      // Validate landmarks before sending to API
      // Check if landmarks are valid (not all zeros or invalid positions)
      const validLandmarks = landmarks.filter(l => 
        l.x !== undefined && l.y !== undefined && 
        l.x > 0 && l.x < 1 && l.y > 0 && l.y < 1
      );
      
      // Only classify if we have valid landmarks (at least 15 out of 21)
      if (validLandmarks.length >= 15) {
        // Convert landmarks to format for backend
        const landmarksData = landmarks.map(landmark => ({
          x: landmark.x,
          y: landmark.y,
          z: landmark.z || 0
        }));

        // Classify gesture (throttle to avoid too many API calls)
        const now = Date.now();
        if (now - lastGestureTimeRef.current > 500) { // Check every 500ms
          lastGestureTimeRef.current = now;
          classifyGesture(landmarksData);
        }
      } else {
        // Invalid landmarks - clear state
        setDetectedGesture('');
        setDetectedText('');
        setConfidence(0);
        lastDetectedTextRef.current = '';
      }
    } else {
      // No hand detected - clear everything and stop any ongoing speech
      if (results.multiHandLandmarks === undefined) {
        // Mediapipe not ready yet
        console.log('Mediapipe results not ready');
      } else {
        // No hands in frame - clear state
        if (detectedText || detectedGesture) {
          console.log('No hands detected - clearing gesture state');
        }
      }
      
      // Clear all gesture state
      setDetectedGesture('');
      setDetectedText('');
      setConfidence(0);
      lastDetectedTextRef.current = '';
      
      // Cancel any ongoing speech when no hand is detected
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }

    ctx.restore();
  }, [classifyGesture, detectedText, detectedGesture]);

  // Initialize Mediapipe Hands
  const initMediapipe = useCallback(() => {
    if (!videoRef.current) {
      console.log('Video element not ready for Mediapipe');
      return;
    }
    
    // Check if video actually has a stream (more reliable than state)
    const video = videoRef.current;
    if (!video.srcObject || !video.srcObject.active) {
      console.log('Video stream not active yet, waiting...');
      setTimeout(() => initMediapipe(), 500);
      return;
    }

    // Wait for Mediapipe to load
    const initHands = async () => {
      try {
        // Check if Mediapipe is loaded - try multiple ways
        let HandsClass = null;
        let retries = 0;
        while (!HandsClass && retries < 15) {
          // Try different ways Mediapipe might be exposed
          HandsClass = window.Hands || 
                      window.self?.Hands || 
                      window.parent?.Hands ||
                      (window.mediapipe && window.mediapipe.Hands) ||
                      (window.self && window.self.mediapipe && window.self.mediapipe.Hands);
          
          if (!HandsClass) {
            console.log(`Waiting for Mediapipe Hands to load... (attempt ${retries + 1}/15)`);
            await new Promise(resolve => setTimeout(resolve, 500));
            retries++;
          }
        }
        
        if (!HandsClass) {
          setError('Mediapipe Hands not loaded. Please refresh the page and check internet connection.');
          console.error('Mediapipe Hands failed to load after 15 attempts');
          console.log('Available window properties:', Object.keys(window).filter(k => k.toLowerCase().includes('hand')));
          return;
        }

        console.log('✅ Mediapipe Hands class found! Initializing...');
        const hands = new HandsClass({
          locateFile: (file) => {
            // Use CDN with proper path
            const url = `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
            console.log('Loading Mediapipe file:', url);
            return url;
          }
        });

        hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 0, // Use lighter model for faster detection
          minDetectionConfidence: 0.3, // Lower threshold for easier detection
          minTrackingConfidence: 0.3 // Lower threshold for easier tracking
        });

        hands.onResults((results) => {
          const handCount = results.multiHandLandmarks?.length || 0;
          if (handCount > 0) {
            console.log(`✅ Mediapipe detected ${handCount} hand(s)!`);
          } else {
            // Log occasionally when no hands detected (every 60 frames ~2 seconds)
            if (Math.random() < 0.05) { // 5% chance to log
              console.log('No hands detected in this frame');
            }
          }
          onMediapipeResults(results);
        });
        
        handsRef.current = hands;
        console.log('✅ Mediapipe Hands initialized successfully');

        // Use manual frame processing (more reliable)
        let frameCount = 0;
        let isProcessing = false;
        const processFrame = async () => {
          const video = videoRef.current;
          const hands = handsRef.current;
          
          // Check if everything is ready - use actual video state, not React state
          if (!video || !hands || !video.srcObject || !video.srcObject.active) {
            // Still schedule next frame to keep checking
            if (video && hands) {
              animationFrameRef.current = requestAnimationFrame(processFrame);
            }
            return;
          }
          
          // Always schedule next frame first to keep loop going
          animationFrameRef.current = requestAnimationFrame(processFrame);
          
          // Prevent concurrent processing
          if (isProcessing) {
            return;
          }
          
          // Check video state - be more lenient
          if (video.readyState < video.HAVE_METADATA) {
            return;
          }
          
          isProcessing = true;
          try {
            frameCount++;
            if (frameCount === 1 || frameCount % 60 === 0) { // Log first frame and every 60 frames
              console.log(`Processing frame ${frameCount}... (video readyState: ${video.readyState}, size: ${video.videoWidth}x${video.videoHeight})`);
            }
            
            // Send frame to Mediapipe - use video element directly
            await hands.send({ image: video });
          } catch (err) {
            console.error('Error sending frame to Mediapipe:', err);
            // Continue processing even if one frame fails
          } finally {
            isProcessing = false;
          }
        };
        
        // Start processing after video is ready
        const startProcessing = () => {
          const video = videoRef.current;
          if (video && video.srcObject && video.srcObject.active && 
              video.readyState >= video.HAVE_CURRENT_DATA && video.videoWidth > 0) {
            console.log('🚀 Starting frame processing loop...');
            console.log(`Video dimensions: ${video.videoWidth}x${video.videoHeight}`);
            console.log(`Video stream active: ${video.srcObject.active}`);
            // Start the frame processing loop immediately
            processFrame();
          } else {
            if (video) {
              console.log(`Waiting for video... readyState: ${video.readyState}, size: ${video.videoWidth}x${video.videoHeight}, stream: ${video.srcObject ? 'exists' : 'none'}`);
            }
            setTimeout(startProcessing, 200);
          }
        };
        
        // Start checking immediately, don't wait
        startProcessing();
      } catch (err) {
        console.error('Error initializing Mediapipe:', err);
        setError('Failed to initialize hand tracking: ' + err.message);
      }
    };

    initHands();
  }, [onMediapipeResults]); // Removed isStreaming dependency - check video.srcObject instead

  // Start webcam
  const startWebcam = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsStreaming(true);
        setError('');
        
        // Wait for video to be ready
        const setupVideo = () => {
          if (canvasRef.current && videoRef.current) {
            const width = videoRef.current.videoWidth || 640;
            const height = videoRef.current.videoHeight || 480;
            canvasRef.current.width = width;
            canvasRef.current.height = height;
            console.log('Canvas size set to:', width, 'x', height);
          }
        };
        
        videoRef.current.onloadedmetadata = () => {
          setupVideo();
          // Wait a bit before initializing Mediapipe to ensure video is playing
          setTimeout(() => {
            initMediapipe();
          }, 1000);
        };
        
        // Also handle play event
        videoRef.current.onplay = () => {
          setupVideo();
        };
        
        // Force play
        videoRef.current.play().catch(err => {
          console.error('Error playing video:', err);
        });
      }
    } catch (err) {
      console.error('Error accessing webcam:', err);
      setError('Failed to access webcam. Please check permissions and allow camera access.');
    }
  }, [initMediapipe]);

  // Stop webcam
  const stopWebcam = useCallback(() => {
    if (cameraRef.current) {
      cameraRef.current.stop();
      cameraRef.current = null;
    }
    if (handsRef.current) {
      handsRef.current.close();
      handsRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    setIsStreaming(false);
    lastDetectedTextRef.current = '';
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopWebcam();
    };
  }, [stopWebcam]);

  // Check if Mediapipe is loaded
  useEffect(() => {
    if (!window.Hands) {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js';
      script.crossOrigin = 'anonymous';
      script.async = true;
      script.onload = () => {
        console.log('Mediapipe Hands loaded');
      };
      script.onerror = () => {
        setError('Failed to load Mediapipe Hands. Please check your internet connection.');
      };
      document.head.appendChild(script);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Navigation */}
        <Navigation />

        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                👶 Gesture Detection
              </h1>
              <p className="text-gray-600 mt-1">
                Show your sign language gestures to the camera
              </p>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Video Feed */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Camera Feed
            </h2>
            <div className="relative bg-black rounded-lg overflow-hidden" style={{ aspectRatio: '4/3' }}>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
                style={{ display: isStreaming ? 'block' : 'none' }}
              />
              <canvas
                ref={canvasRef}
                className="w-full h-full absolute top-0 left-0"
                style={{ display: isStreaming ? 'block' : 'none' }}
              />
              {!isStreaming && (
                <div className="absolute inset-0 flex items-center justify-center text-white bg-black bg-opacity-50 rounded-lg">
                  <div className="text-center">
                    <div className="text-6xl mb-4">📹</div>
                    <p>Camera not started</p>
                  </div>
                </div>
              )}
            </div>
            <div className="mt-4 flex gap-4">
              {!isStreaming ? (
                <button
                  onClick={startWebcam}
                  className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                >
                  Start Camera
                </button>
              ) : (
                <button
                  onClick={stopWebcam}
                  className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
                >
                  Stop Camera
                </button>
              )}
            </div>
          </div>

          {/* Gesture Detection Results */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-800">
                Detected Gesture
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const newVoiceState = !voiceEnabled;
                    setVoiceEnabled(newVoiceState);
                    voiceEnabledRef.current = newVoiceState; // Update ref immediately
                    // Always cancel speech when turning voice off
                    if (!newVoiceState && 'speechSynthesis' in window) {
                      window.speechSynthesis.cancel();
                      console.log('🔇 Voice turned OFF - speech cancelled');
                    }
                  }}
                  className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 ${
                    voiceEnabled
                      ? 'bg-green-500 text-white hover:bg-green-600'
                      : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
                  }`}
                  title={voiceEnabled ? 'Click to mute voice' : 'Click to enable voice'}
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
                  onClick={() => {
                    if ('speechSynthesis' in window) {
                      window.speechSynthesis.cancel();
                      console.log('🔇 Voice stopped in Child Dashboard');
                    }
                  }}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-colors flex items-center gap-2"
                  title="Stop current voice output"
                >
                  <span>⏹️</span>
                  <span>Stop</span>
                </button>
              </div>
            </div>
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg p-6 text-center">
                <div className="text-6xl mb-4">🤟</div>
                {detectedText ? (
                  <>
                    <div className="text-3xl font-bold text-gray-800 mb-2">
                      {detectedText}
                    </div>
                    <div className="text-lg text-gray-600 mb-2">
                      Gesture: {detectedGesture}
                    </div>
                    <div className="text-sm text-gray-500">
                      Confidence: {(confidence * 100).toFixed(0)}%
                    </div>
                  </>
                ) : (
                  <div className="text-gray-500">
                    {isStreaming ? 'No gesture detected' : 'Show a gesture to the camera'}
                  </div>
                )}
              </div>

              <div className="bg-blue-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-2">
                  Instructions:
                </h3>
                <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                  <li>Position your hand in front of the camera</li>
                  <li>Make clear sign language gestures</li>
                  <li>Red dots show hand landmarks</li>
                  <li>Green lines connect the landmarks</li>
                  <li>Detected gestures will be spoken aloud</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChildDashboard;
