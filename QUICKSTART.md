# Quick Start Guide

## 🚀 Getting Started

### 1. Install Dependencies

#### Backend (Python)
```bash
# Activate virtual environment (if not already activated)
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install Python packages
pip install -r requirements.txt
```

#### Frontend (Node.js)
```bash
cd client
npm install
```

### 2. Start the Application

#### Option A: Using Batch Files (Windows)
1. Open `start_backend.bat` to start the Flask server
2. Open a new terminal and run `start_frontend.bat` to start React

#### Option B: Manual Start
```bash
# Terminal 1 - Backend
cd server
python app.py

# Terminal 2 - Frontend
cd client
npm start
```

### 3. Access the Application

1. Open your browser and navigate to `http://localhost:3000`
2. Create a profile with your name and select "Child" role
3. Click "Start Camera" to begin gesture recognition
4. Show sign language gestures to the camera!

## 📋 Requirements Checklist

- [ ] Python 3.8+ installed
- [ ] Node.js 16+ installed
- [ ] Webcam connected and working
- [ ] Browser with camera permissions enabled
- [ ] Backend server running on port 5000
- [ ] Frontend server running on port 3000

## 🔧 Troubleshooting

### Camera Not Working
- Check browser permissions for camera access
- Ensure no other app is using the camera
- Try refreshing the page

### Mediapipe Not Loading
- Check internet connection (Mediapipe loads from CDN)
- Clear browser cache
- Check browser console for errors

### Backend Connection Error
- Ensure Flask server is running on port 5000
- Check that `flask-cors` is installed
- Verify no firewall is blocking the connection

## 🎯 Testing Gestures

Try these gestures:
- **OK Sign**: Touch thumb and index finger together
- **Peace Sign**: Extend index and middle fingers
- **Thumbs Up**: Point thumb upward
- **Hello/Wave**: Open hand with all fingers extended
- **Fist**: Close all fingers

## 📝 Notes

- Gestures are recognized with rule-based classification
- For production, train a TensorFlow model with your gesture dataset
- Web Speech API may have different voices depending on your browser/OS

