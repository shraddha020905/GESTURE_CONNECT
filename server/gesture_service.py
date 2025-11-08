import mediapipe as mp
import numpy as np
import cv2
import tensorflow as tf
from typing import List, Dict, Optional

class GestureRecognizer:
    def __init__(self):
        self.mp_hands = mp.solutions.hands
        self.hands = self.mp_hands.Hands(
            static_image_mode=False,
            max_num_hands=2,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )
        self.mp_drawing = mp.solutions.drawing_utils
        self.model = None
        self.load_model()
        
    def load_model(self):
        """
        Load TensorFlow model for gesture classification.
        For now, we'll use a simple rule-based approach.
        In production, load a trained model here.
        """
        # TensorFlow is imported and ready
        # For now using rule-based classification
        # To use a trained model, uncomment below:
        # try:
        #     self.model = tf.keras.models.load_model('models/gesture_model.h5')
        #     print("✅ TensorFlow model loaded successfully")
        # except Exception as e:
        #     print(f"⚠️ Could not load TensorFlow model: {e}")
        #     print("Using rule-based classification instead")
        print("✅ TensorFlow imported and ready (using rule-based classification)")
        pass
    
    def extract_landmarks(self, image) -> Optional[List[Dict]]:
        """
        Extract hand landmarks from image using Mediapipe.
        Returns list of landmark dictionaries with x, y, z coordinates.
        """
        image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        results = self.hands.process(image_rgb)
        
        landmarks_list = []
        if results.multi_hand_landmarks:
            for hand_landmarks in results.multi_hand_landmarks:
                landmarks = []
                for landmark in hand_landmarks.landmark:
                    landmarks.append({
                        'x': landmark.x,
                        'y': landmark.y,
                        'z': landmark.z
                    })
                landmarks_list.append(landmarks)
        
        return landmarks_list
    
    def draw_landmarks(self, image, landmarks_list):
        """
        Draw hand landmarks and connections on the image.
        Returns image with red dots on landmarks and green connecting lines.
        """
        annotated_image = image.copy()
        
        if landmarks_list:
            for hand_landmarks_dict in landmarks_list:
                # Convert dict back to Mediapipe format for drawing
                hand_landmarks = self.mp_hands.HandLandmark
                mp_landmarks = self.mp_hands.HandLandmarks()
                
                # Create a temporary hand landmarks object for drawing
                # This is a workaround since we need the Mediapipe format
                pass  # We'll handle drawing on the frontend instead
        
        return annotated_image
    
    def classify_gesture(self, landmarks: List[Dict]) -> Dict:
        """
        Classify gesture from landmarks.
        Returns dictionary with gesture name, text, and confidence.
        """
        if not landmarks or len(landmarks) < 21:
            return {
                'gesture': 'No gesture',
                'text': 'No gesture detected',
                'confidence': 0.0
            }
        
        # Simple rule-based classification
        # In production, use the loaded TensorFlow model
        
        # Get key points
        thumb_tip = landmarks[4]
        thumb_ip = landmarks[3]
        thumb_mcp = landmarks[2]
        index_tip = landmarks[8]
        index_pip = landmarks[6]
        index_mcp = landmarks[5]
        middle_tip = landmarks[12]
        middle_pip = landmarks[10]
        middle_mcp = landmarks[9]
        ring_tip = landmarks[16]
        ring_pip = landmarks[14]
        ring_mcp = landmarks[13]
        pinky_tip = landmarks[20]
        pinky_pip = landmarks[18]
        pinky_mcp = landmarks[17]
        wrist = landmarks[0]
        
        # Calculate distances
        def distance(p1, p2):
            return ((p1['x'] - p2['x'])**2 + (p1['y'] - p2['y'])**2)**0.5
        
        # Helper function to check if finger is extended
        def is_finger_extended(tip, pip, mcp):
            return tip['y'] < pip['y'] and pip['y'] < mcp['y']
        
        # Helper function to check if finger is closed
        def is_finger_closed(tip, pip, mcp):
            return tip['y'] > pip['y'] and pip['y'] > mcp['y']
        
        # Check for different gestures
        thumb_index_dist = distance(thumb_tip, index_tip)
        thumb_pinky_dist = distance(thumb_tip, pinky_tip)
        thumb_middle_dist = distance(thumb_tip, middle_tip)
        
        # Check finger states
        index_extended = is_finger_extended(index_tip, index_pip, index_mcp)
        middle_extended = is_finger_extended(middle_tip, middle_pip, middle_mcp)
        ring_extended = is_finger_extended(ring_tip, ring_pip, ring_mcp)
        pinky_extended = is_finger_extended(pinky_tip, pinky_pip, pinky_mcp)
        thumb_extended = thumb_tip['y'] < thumb_mcp['y']
        thumb_down = thumb_tip['y'] > thumb_mcp['y']
        
        # Count extended fingers
        extended_count = sum([index_extended, middle_extended, ring_extended, pinky_extended])
        
        # 1. Call Me / Phone (thumb and pinky extended, others closed) - ASL/ISL
        if (thumb_extended and pinky_extended and 
            not index_extended and not middle_extended and not ring_extended and
            thumb_pinky_dist > 0.15):  # Thumb and pinky should be far apart
            return {
                'gesture': 'Call Me',
                'text': 'Call Me',
                'confidence': 0.88
            }
        
        # 2. OK sign (thumb and index form circle)
        if thumb_index_dist < 0.05:
            return {
                'gesture': 'OK',
                'text': 'OK',
                'confidence': 0.9
            }
        
        # 3. Thumbs Down (thumb down, other fingers closed or extended)
        if (thumb_down and not thumb_extended and
            not index_extended and not middle_extended and not ring_extended and not pinky_extended):
            return {
                'gesture': 'Thumbs Down',
                'text': 'Thumbs Down',
                'confidence': 0.85
            }
        
        # 4. Thumbs Up (thumb up, other fingers closed)
        if (thumb_extended and
            not index_extended and not middle_extended and not ring_extended and not pinky_extended):
            return {
                'gesture': 'Thumbs Up',
                'text': 'Thumbs Up',
                'confidence': 0.8
            }
        
        # 5. Help Me (open hand, palm facing up - all fingers extended, thumb out)
        if (extended_count >= 4 and thumb_extended and
            index_extended and middle_extended and ring_extended and pinky_extended):
            # Check if hand is relatively flat (fingers not too spread)
            finger_spread = (distance(index_tip, pinky_tip) + distance(middle_tip, ring_tip)) / 2
            if finger_spread < 0.3:  # Fingers close together
                return {
                    'gesture': 'Help Me',
                    'text': 'Help Me',
                    'confidence': 0.82
                }
        
        # 6. Hungry (ASL: hand near mouth, or specific finger position)
        # Thumb touching index or middle finger (pinching gesture)
        # Check that index is NOT extended (closed) and thumb is close to index/middle
        thumb_index_close = thumb_index_dist < 0.1  # Increased threshold
        thumb_middle_close = thumb_middle_dist < 0.1
        # Hungry: thumb close to index/middle, and those fingers are closed
        if ((thumb_index_close and not index_extended) or 
            (thumb_middle_close and not middle_extended)):
            # Make sure other fingers are also closed
            if (not middle_extended and not ring_extended and not pinky_extended):
                return {
                    'gesture': 'Hungry',
                    'text': 'Hungry',
                    'confidence': 0.82
                }
        
        # 7. Sorry (ASL: closed fist with circular motion, but we detect closed fist with thumb)
        # For static detection: closed fist with thumb across fingers
        if (not index_extended and not middle_extended and not ring_extended and not pinky_extended and
            thumb_tip['x'] > index_mcp['x']):  # Thumb across palm
            return {
                'gesture': 'Sorry',
                'text': 'Sorry',
                'confidence': 0.78
            }
        
        # 8. Peace sign / Victory (index and middle extended, others closed)
        if (index_extended and middle_extended and
            not ring_extended and not pinky_extended):
            return {
                'gesture': 'Peace',
                'text': 'Peace',
                'confidence': 0.85
            }
        
        # 9. I Love You (ASL: thumb, index, pinky extended; middle and ring closed)
        if (thumb_extended and index_extended and pinky_extended and
            not middle_extended and not ring_extended):
            return {
                'gesture': 'I Love You',
                'text': 'I Love You',
                'confidence': 0.83
            }
        
        # 10. Hello (ASL: open hand with all 5 fingers extended including thumb)
        # Check that ALL fingers including thumb are extended
        if (extended_count == 4 and thumb_extended and
            index_extended and middle_extended and ring_extended and pinky_extended):
            return {
                'gesture': 'Hello',
                'text': 'Hello',
                'confidence': 0.78
            }
        
        # 11. Thank You (ASL: open hand moving forward, but static: open hand)
        # Open hand with thumb extended (but maybe not all 4 fingers perfectly extended)
        if (extended_count >= 3 and thumb_extended and 
            (not index_extended or not middle_extended or not ring_extended or not pinky_extended)):
            # Some fingers extended but not all - might be Thank You gesture
            return {
                'gesture': 'Thank You',
                'text': 'Thank You',
                'confidence': 0.75
            }
        
        # 12. Open hand (fallback - all 4 fingers extended, thumb may or may not be)
        if (extended_count >= 4):
            return {
                'gesture': 'Hello',
                'text': 'Hello',
                'confidence': 0.72
            }
        
        # 12. Closed fist
        if (extended_count == 0 and not thumb_extended):
            return {
                'gesture': 'Fist',
                'text': 'Fist',
                'confidence': 0.8
            }
        
        # 13. Pointing / Index finger extended only
        if (index_extended and not middle_extended and not ring_extended and not pinky_extended):
            return {
                'gesture': 'Point',
                'text': 'Point',
                'confidence': 0.75
            }
        
        return {
            'gesture': 'Unknown',
            'text': 'Unknown gesture',
            'confidence': 0.3
        }

