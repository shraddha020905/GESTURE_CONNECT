# 🚀 Setup Instructions - Gesture Connect

## Step 1: Install Backend Dependencies

1. **Activate your virtual environment** (if not already activated):
   ```bash
   # Windows:
   venv\Scripts\activate
   
   # You should see (venv) in your terminal prompt
   ```

2. **Install Python packages**:
   ```bash
   pip install -r requirements.txt
   ```

   This installs:
   - Flask (web framework)
   - Flask-CORS (cross-origin support)
   - Flask-RESTful (API framework)
   - Mediapipe (hand tracking)
   - TensorFlow (machine learning)
   - OpenCV (computer vision)
   - NumPy (numerical computing)

## Step 2: Install Frontend Dependencies

1. **Navigate to the client folder**:
   ```bash
   cd client
   ```

2. **Install Node.js packages**:
   ```bash
   npm install
   ```

   This installs:
   - React and React DOM
   - React Router (navigation)
   - Axios (API calls)
   - TailwindCSS (styling)

## Step 3: Start the Application

### Option A: Using Batch Files (Windows - Easiest)

1. **Start Backend** (Terminal 1):
   - Double-click `start_backend.bat`
   - OR run: `start_backend.bat` from terminal
   - Wait for: "Running on http://127.0.0.1:5000"

2. **Start Frontend** (Terminal 2):
   - Double-click `start_frontend.bat`
   - OR run: `start_frontend.bat` from terminal
   - Browser should open automatically at `http://localhost:3000`

### Option B: Manual Start

1. **Terminal 1 - Backend**:
   ```bash
   cd server
   python app.py
   ```
   You should see: `* Running on http://127.0.0.1:5000`

2. **Terminal 2 - Frontend**:
   ```bash
   cd client
   npm start
   ```
   Browser should open at `http://localhost:3000`

## Step 4: Use the Application

1. **Open Browser**: Navigate to `http://localhost:3000`

2. **Create Profile**:
   - Click "Create Profile"
   - Enter your name
   - Select role: **👶 Child** (for sign language user)
   - Click "Start"

3. **Start Camera**:
   - Click "Start Camera" button
   - Allow camera permissions when prompted
   - Position your hand in front of the camera

4. **Try Gestures**:
   - **OK Sign**: Touch thumb and index finger together
   - **Peace Sign**: Extend index and middle fingers
   - **Thumbs Up**: Point thumb upward
   - **Hello/Wave**: Open hand with all fingers extended
   - **Fist**: Close all fingers

5. **Watch for Results**:
   - Red dots appear on hand landmarks
   - Green lines connect the landmarks
   - Detected gesture appears on the right
   - Voice speaks the detected word automatically

## 🔧 Troubleshooting

### Backend Issues

**Problem**: `ModuleNotFoundError: No module named 'flask'`
- **Solution**: Make sure virtual environment is activated and run `pip install -r requirements.txt`

**Problem**: Port 5000 already in use
- **Solution**: Change port in `server/app.py` line 113: `app.run(debug=True, port=5001)`

### Frontend Issues

**Problem**: `npm install` fails
- **Solution**: 
  - Delete `node_modules` folder
  - Delete `package-lock.json`
  - Run `npm install` again

**Problem**: Mediapipe not loading
- **Solution**: 
  - Check internet connection (Mediapipe loads from CDN)
  - Clear browser cache
  - Check browser console (F12) for errors

### Camera Issues

**Problem**: Camera not working
- **Solution**: 
  - Check browser permissions (allow camera access)
  - Ensure no other app is using the camera
  - Try a different browser (Chrome recommended)
  - Check if camera works in other applications

**Problem**: "Failed to access webcam" error
- **Solution**: 
  - Grant camera permissions in browser settings
  - Use HTTPS or localhost (required for camera access)
  - Check camera is not blocked by antivirus/firewall

## 📝 Notes

- **Backend must be running** before using the frontend (for API calls)
- **Camera permissions** are required for gesture recognition
- **Internet connection** needed for Mediapipe (loads from CDN)
- Gestures use **rule-based detection** - for production, train a TensorFlow model

## ✅ Checklist

Before running, make sure:
- [ ] Python 3.8+ installed
- [ ] Node.js 16+ installed
- [ ] Virtual environment activated
- [ ] Backend dependencies installed (`pip install -r requirements.txt`)
- [ ] Frontend dependencies installed (`cd client && npm install`)
- [ ] Backend server running on port 5000
- [ ] Frontend server running on port 3000
- [ ] Camera connected and working
- [ ] Browser with camera permissions enabled

## 🎯 Next Steps After Setup

1. Test all gestures (OK, Peace, Thumbs Up, Hello, Fist)
2. Check that voice output works
3. Verify hand tracking visualization (red dots, green lines)
4. Try creating multiple profiles
5. For production: Train a TensorFlow model with your gesture dataset

## 🆘 Still Having Issues?

1. Check the browser console (F12) for errors
2. Check the backend terminal for error messages
3. Verify all dependencies are installed correctly
4. Make sure both servers are running
5. Try restarting both servers

Good luck! 🚀

