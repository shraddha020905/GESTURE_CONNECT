# Gesture Connect - Sign Language Gesture Guide

## Available Gestures (13+)

### 1. 📞 **Call Me**
- **How to make:** Extend thumb and pinky, keep other fingers closed
- **ASL/ISL:** Phone gesture
- **Voice output:** "Call Me"

### 2. 👎 **Thumbs Down**
- **How to make:** Point thumb downward, keep all other fingers closed
- **Voice output:** "Thumbs Down"

### 3. 🆘 **Help Me**
- **How to make:** Open hand with all fingers extended, palm facing up
- **ASL/ISL:** Help gesture
- **Voice output:** "Help Me"

### 4. 🍽️ **Hungry**
- **How to make:** Touch thumb to index or middle finger (pinching gesture)
- **ASL/ISL:** Hungry sign
- **Voice output:** "Hungry"

### 5. 🙏 **Sorry**
- **How to make:** Closed fist with thumb across palm
- **ASL/ISL:** Sorry gesture
- **Voice output:** "Sorry"

### 6. ❤️ **I Love You**
- **How to make:** Extend thumb, index, and pinky; keep middle and ring closed
- **ASL:** Classic "I Love You" sign
- **Voice output:** "I Love You"

### 7. 🙏 **Thank You**
- **How to make:** Open hand with all fingers extended
- **ASL/ISL:** Thank you gesture
- **Voice output:** "Thank You"

### 8. 👉 **Point**
- **How to make:** Extend only index finger, keep others closed
- **Voice output:** "Point"

### 9. ✌️ **Peace / Victory**
- **How to make:** Extend index and middle fingers, keep others closed
- **Voice output:** "Peace"

### 10. 👋 **Hello**
- **How to make:** Open hand with all fingers extended
- **ASL/ISL:** Hello/wave gesture
- **Voice output:** "Hello"

### 11. 👊 **Fist**
- **How to make:** Close all fingers into a fist
- **Voice output:** "Fist"

### 12. 👍 **Thumbs Up**
- **How to make:** Point thumb upward, keep other fingers closed
- **Voice output:** "Thumbs Up"

### 13. 👌 **OK**
- **How to make:** Touch thumb and index finger to form a circle
- **Voice output:** "OK"

---

## Tips for Best Detection

1. **Lighting:** Ensure good lighting so your hand is clearly visible
2. **Distance:** Keep your hand 1-2 feet from the camera
3. **Position:** Show your hand clearly in the camera frame
4. **Hold steady:** Hold the gesture for 1-2 seconds for better detection
5. **Background:** Use a contrasting background for better hand detection

## How It Works

- **Mediapipe** detects hand landmarks (21 points per hand)
- **Rule-based classification** analyzes finger positions
- **Voice output** speaks the detected gesture using Web Speech API
- **Visual feedback** shows red dots on landmarks and green connecting lines

---

## Future Enhancements

- More ASL/ISL gestures
- Custom gesture training
- Gesture history
- Multi-hand detection
- Machine learning model for better accuracy

