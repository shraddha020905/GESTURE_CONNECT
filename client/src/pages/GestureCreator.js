import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navigation from '../components/Navigation';

/**
 * GestureCreator Component
 * 
 * This page allows caretakers/teachers to:
 * - Record or upload videos for new gestures
 * - Give gestures a name and description
 * - Save custom gestures to the database
 * - Edit or delete custom gestures
 */
const GestureCreator = () => {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [gestureName, setGestureName] = useState('');
  const [gestureDescription, setGestureDescription] = useState('');
  const [gestureInstructions, setGestureInstructions] = useState(''); // Step-by-step instructions for teaching
  const [customGestures, setCustomGestures] = useState([]);
  const [editingGesture, setEditingGesture] = useState(null);
  const [recordedLandmarks, setRecordedLandmarks] = useState([]);
  const [isTeachingMode, setIsTeachingMode] = useState(false); // Mode for teaching children
  const handsRef = useRef(null);
  const animationFrameRef = useRef(null);
  const landmarksHistoryRef = useRef([]);

  // Load custom gestures on mount
  useEffect(() => {
    loadCustomGestures();
  }, []);

  /**
   * Load custom gestures from backend
   */
  const loadCustomGestures = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/custom-gestures');
      if (response.data) {
        setCustomGestures(response.data);
      }
    } catch (error) {
      console.error('Error loading custom gestures:', error);
    }
  };

  /**
   * Initialize Mediapipe Hands for gesture recording
   */
  const initMediapipe = useCallback(() => {
    if (!videoRef.current || !videoRef.current.srcObject) {
      return;
    }

    const initHands = async () => {
      try {
        let HandsClass = null;
        let retries = 0;
        while (!HandsClass && retries < 10) {
          HandsClass = window.Hands || 
                      window.self?.Hands || 
                      window.parent?.Hands;
          if (!HandsClass) {
            await new Promise(resolve => setTimeout(resolve, 500));
            retries++;
          }
        }

        if (!HandsClass) {
          console.error('Mediapipe Hands not loaded');
          return;
        }

        const hands = new HandsClass({
          locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
          }
        });

        hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 0,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        hands.onResults((results) => {
          const canvas = canvasRef.current;
          const video = videoRef.current;
          if (!canvas || !video) return;

          const ctx = canvas.getContext('2d');
          ctx.save();
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];
            
            // Draw landmarks
            ctx.fillStyle = '#FF0000';
            ctx.strokeStyle = '#8B0000';
            ctx.lineWidth = 2;
            landmarks.forEach((landmark) => {
              const x = landmark.x * canvas.width;
              const y = landmark.y * canvas.height;
              ctx.beginPath();
              ctx.arc(x, y, 6, 0, 2 * Math.PI);
              ctx.fill();
              ctx.stroke();
            });

            // Draw connections
            ctx.strokeStyle = '#00FF00';
            ctx.lineWidth = 3;
            const connections = [
              [0, 1], [1, 2], [2, 3], [3, 4],
              [0, 5], [5, 6], [6, 7], [7, 8],
              [0, 9], [9, 10], [10, 11], [11, 12],
              [0, 13], [13, 14], [14, 15], [15, 16],
              [0, 17], [17, 18], [18, 19], [19, 20],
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

            // If recording, save landmarks
            if (isRecording) {
              const landmarksData = landmarks.map(landmark => ({
                x: landmark.x,
                y: landmark.y,
                z: landmark.z || 0
              }));
              landmarksHistoryRef.current.push(landmarksData);
            }
          }

          ctx.restore();
        });

        handsRef.current = hands;

        // Start frame processing
        const processFrame = async () => {
          const video = videoRef.current;
          const hands = handsRef.current;
          
          if (!video || !hands || !video.srcObject || !video.srcObject.active) {
            if (video && hands) {
              animationFrameRef.current = requestAnimationFrame(processFrame);
            }
            return;
          }

          animationFrameRef.current = requestAnimationFrame(processFrame);

          if (video.readyState < video.HAVE_METADATA) {
            return;
          }

          try {
            await hands.send({ image: video });
          } catch (err) {
            console.error('Error processing frame:', err);
          }
        };

        const startProcessing = () => {
          const video = videoRef.current;
          if (video && video.srcObject && video.srcObject.active && 
              video.readyState >= video.HAVE_CURRENT_DATA && video.videoWidth > 0) {
            processFrame();
          } else {
            setTimeout(startProcessing, 200);
          }
        };

        startProcessing();
      } catch (err) {
        console.error('Error initializing Mediapipe:', err);
      }
    };

    initHands();
  }, [isRecording]);

  /**
   * Start webcam
   */
  const startWebcam = async () => {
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
        
        videoRef.current.onloadedmetadata = () => {
          if (canvasRef.current && videoRef.current) {
            const width = videoRef.current.videoWidth || 640;
            const height = videoRef.current.videoHeight || 480;
            canvasRef.current.width = width;
            canvasRef.current.height = height;
          }
          setTimeout(() => {
            initMediapipe();
          }, 1000);
        };
        
        videoRef.current.play().catch(err => {
          console.error('Error playing video:', err);
        });
      }
    } catch (err) {
      console.error('Error accessing webcam:', err);
      alert('Failed to access webcam. Please check permissions.');
    }
  };

  /**
   * Stop webcam
   */
  const stopWebcam = () => {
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
    setIsRecording(false);
    landmarksHistoryRef.current = [];
  };

  /**
   * Start recording gesture
   */
  const startRecording = () => {
    if (!isStreaming) {
      alert('Please start the camera first');
      return;
    }
    landmarksHistoryRef.current = [];
    setIsRecording(true);
  };

  /**
   * Stop recording and save landmarks
   */
  const stopRecording = () => {
    setIsRecording(false);
    if (landmarksHistoryRef.current.length > 0) {
      // Use the most common landmarks (average of all frames)
      const avgLandmarks = calculateAverageLandmarks(landmarksHistoryRef.current);
      setRecordedLandmarks(avgLandmarks);
    }
  };

  /**
   * Calculate average landmarks from history
   */
  const calculateAverageLandmarks = (history) => {
    if (history.length === 0) return [];
    
    const avg = Array(21).fill(null).map((_, index) => {
      const values = history
        .filter(frame => frame[index])
        .map(frame => frame[index]);
      
      if (values.length === 0) return { x: 0, y: 0, z: 0 };
      
      return {
        x: values.reduce((sum, v) => sum + v.x, 0) / values.length,
        y: values.reduce((sum, v) => sum + v.y, 0) / values.length,
        z: values.reduce((sum, v) => sum + (v.z || 0), 0) / values.length
      };
    });
    
    return avg;
  };

  /**
   * Save custom gesture
   */
  const saveGesture = async () => {
    if (!gestureName.trim()) {
      alert('Please enter a gesture name');
      return;
    }

    if (recordedLandmarks.length === 0 && !editingGesture) {
      alert('Please record a gesture first');
      return;
    }

    try {
      const gestureData = {
        name: gestureName,
        description: gestureDescription,
        instructions: gestureInstructions, // Add instructions for teaching
        landmarks: recordedLandmarks.length > 0 ? recordedLandmarks : editingGesture?.landmarks_data
      };

      if (editingGesture) {
        // Update existing gesture
        await axios.put(`http://localhost:5000/api/custom-gestures/${editingGesture.id}`, gestureData);
      } else {
        // Create new gesture
        await axios.post('http://localhost:5000/api/custom-gestures', gestureData);
      }

      // Reset form
      setGestureName('');
      setGestureDescription('');
      setGestureInstructions('');
      setRecordedLandmarks([]);
      setEditingGesture(null);
      landmarksHistoryRef.current = [];

      // Reload gestures
      loadCustomGestures();
      
      alert(editingGesture ? 'Gesture updated successfully!' : 'Gesture saved successfully!');
    } catch (error) {
      console.error('Error saving gesture:', error);
      alert('Failed to save gesture: ' + (error.response?.data?.error || error.message));
    }
  };

  /**
   * Delete custom gesture
   */
  const deleteGesture = async (gestureId) => {
    if (!window.confirm('Are you sure you want to delete this gesture?')) {
      return;
    }

    try {
      await axios.delete(`http://localhost:5000/api/custom-gestures/${gestureId}`);
      loadCustomGestures();
      alert('Gesture deleted successfully!');
    } catch (error) {
      console.error('Error deleting gesture:', error);
      alert('Failed to delete gesture: ' + (error.response?.data?.error || error.message));
    }
  };

  /**
   * Edit custom gesture
   */
  const editGesture = (gesture) => {
    setEditingGesture(gesture);
    setGestureName(gesture.gesture_name);
    setGestureDescription(gesture.description || '');
    setGestureInstructions(gesture.instructions || '');
    setRecordedLandmarks(JSON.parse(gesture.landmarks_data));
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopWebcam();
    };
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
                ✏️ Gesture Creator
              </h1>
              <p className="text-gray-600 mt-1">
                Create and manage custom sign language gestures
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recording Section */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Record Gesture
            </h2>
            
            <div className="relative bg-black rounded-lg overflow-hidden mb-4" style={{ aspectRatio: '4/3' }}>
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
              {isRecording && (
                <div className="absolute top-4 left-4 bg-red-600 text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2">
                  <span className="w-3 h-3 bg-white rounded-full animate-pulse"></span>
                  Recording...
                </div>
              )}
            </div>

            <div className="flex gap-4 mb-4">
              {!isStreaming ? (
                <button
                  onClick={startWebcam}
                  className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                >
                  Start Camera
                </button>
              ) : (
                <>
                  {!isRecording ? (
                    <button
                      onClick={startRecording}
                      className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
                    >
                      Start Recording
                    </button>
                  ) : (
                    <button
                      onClick={stopRecording}
                      className="flex-1 px-6 py-3 bg-yellow-600 text-white rounded-lg font-semibold hover:bg-yellow-700 transition-colors"
                    >
                      Stop Recording
                    </button>
                  )}
                  <button
                    onClick={stopWebcam}
                    className="px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors"
                  >
                    Stop Camera
                  </button>
                </>
              )}
            </div>

            {/* Gesture Form */}
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Gesture Name *
                </label>
                <input
                  type="text"
                  value={gestureName}
                  onChange={(e) => setGestureName(e.target.value)}
                  placeholder="e.g., 'Water', 'Bathroom', 'Happy'"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Description
                </label>
                <textarea
                  value={gestureDescription}
                  onChange={(e) => setGestureDescription(e.target.value)}
                  placeholder="Describe what this gesture means..."
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Teaching Instructions (for children)
                </label>
                <textarea
                  value={gestureInstructions}
                  onChange={(e) => setGestureInstructions(e.target.value)}
                  placeholder="Step-by-step instructions on how to make this gesture (e.g., '1. Start with your hand open. 2. Extend your thumb and pinky...')"
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  These instructions will be used to teach children how to make this gesture
                </p>
              </div>
              <button
                onClick={saveGesture}
                disabled={!gestureName.trim() || (recordedLandmarks.length === 0 && !editingGesture)}
                className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {editingGesture ? 'Update Gesture' : 'Save Gesture'}
              </button>
              {editingGesture && (
                <button
                  onClick={() => {
                    setEditingGesture(null);
                    setGestureName('');
                    setGestureDescription('');
                    setRecordedLandmarks([]);
                  }}
                  className="w-full px-6 py-3 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </div>

          {/* Custom Gestures List */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Custom Gestures ({customGestures.length})
            </h2>
            
            {customGestures.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-4xl mb-4">📝</div>
                <p className="text-gray-600">
                  No custom gestures yet. Create one to get started!
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {customGestures.map((gesture) => (
                  <div
                    key={gesture.id}
                    className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg p-4 border border-indigo-200"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-800 text-lg mb-1">
                          {gesture.gesture_name}
                        </h3>
                        {gesture.description && (
                          <p className="text-sm text-gray-600 mb-2">
                            {gesture.description}
                          </p>
                        )}
                        <p className="text-xs text-gray-500">
                          Created: {new Date(gesture.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => editGesture(gesture)}
                          className="px-3 py-1 bg-blue-500 text-white rounded-lg text-sm font-semibold hover:bg-blue-600 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteGesture(gesture.id)}
                          className="px-3 py-1 bg-red-500 text-white rounded-lg text-sm font-semibold hover:bg-red-600 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GestureCreator;

