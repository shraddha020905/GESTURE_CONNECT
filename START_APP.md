# 🚀 Starting Gesture Connect

## Current Status

### Backend Server
- **Status**: Should be running on `http://localhost:5000`
- **API Endpoint**: `/api/profiles` and `/api/process-gesture`
- **To verify**: Open `http://localhost:5000/api/profiles` in browser

### Frontend Server  
- **Status**: Starting on `http://localhost:3000`
- **Wait time**: Usually 30-60 seconds for first start
- **To verify**: Open `http://localhost:3000` in browser

## If Frontend Doesn't Start

### Check for Errors
1. Look at the terminal where `npm start` is running
2. Check for compilation errors
3. Common issues:
   - Missing dependencies
   - Port 3000 already in use
   - Syntax errors in code

### Manual Start
If automatic start failed, try:
```bash
cd client
npm start
```

### Alternative: Use Different Port
If port 3000 is busy:
```bash
cd client
set PORT=3001
npm start
```
Then open `http://localhost:3001`

## Quick Test

1. **Backend Test**: 
   - Open: `http://localhost:5000/api/profiles`
   - Should see: `[]` (empty array)

2. **Frontend Test**:
   - Open: `http://localhost:3000`
   - Should see: Gesture Connect landing page

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### Clear Cache and Restart
```bash
cd client
Remove-Item -Recurse -Force node_modules\.cache
npm start
```

### Check Node Version
```bash
node --version  # Should be 16+
npm --version    # Should be 8+
```

## Expected Behavior

Once both servers are running:
1. ✅ Backend responds at `localhost:5000`
2. ✅ Frontend loads at `localhost:3000`
3. ✅ You can create a profile
4. ✅ You can access the Child Dashboard
5. ✅ Camera and gesture recognition work

