from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_restful import Api, Resource
import sqlite3
import os
import json
from datetime import datetime
from gesture_service import GestureRecognizer

app = Flask(__name__)
CORS(app)
api = Api(app)

# Database setup
DB_PATH = 'gesture_connect.db'

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    
    # Profiles table
    c.execute('''
        CREATE TABLE IF NOT EXISTS profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            role TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    ''')
    
    # Custom gestures table
    c.execute('''
        CREATE TABLE IF NOT EXISTS custom_gestures (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            profile_id INTEGER,
            gesture_name TEXT NOT NULL,
            description TEXT,
            landmarks_data TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (profile_id) REFERENCES profiles (id)
        )
    ''')
    
    # Add description column if it doesn't exist (for existing databases)
    try:
        c.execute('ALTER TABLE custom_gestures ADD COLUMN description TEXT')
    except sqlite3.OperationalError:
        pass  # Column already exists
    
    conn.commit()
    conn.close()

init_db()

# Initialize gesture recognizer (lazy loading to avoid blocking server start)
gesture_recognizer = None

def get_gesture_recognizer():
    global gesture_recognizer
    if gesture_recognizer is None:
        try:
            gesture_recognizer = GestureRecognizer()
        except Exception as e:
            print(f"Warning: Could not initialize GestureRecognizer: {e}")
            gesture_recognizer = None
    return gesture_recognizer

class ProfileResource(Resource):
    def get(self, profile_id=None):
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        
        if profile_id:
            c.execute('SELECT * FROM profiles WHERE id = ?', (profile_id,))
            profile = c.fetchone()
            conn.close()
            if profile:
                return {'id': profile['id'], 'name': profile['name'], 'role': profile['role'], 'created_at': profile['created_at']}
            return {'error': 'Profile not found'}, 404
        else:
            c.execute('SELECT * FROM profiles ORDER BY created_at DESC')
            profiles = c.fetchall()
            conn.close()
            return [{'id': p['id'], 'name': p['name'], 'role': p['role'], 'created_at': p['created_at']} for p in profiles]
    
    def post(self):
        data = request.get_json()
        name = data.get('name')
        role = data.get('role')
        
        if not name or not role:
            return {'error': 'Name and role are required'}, 400
        
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute(
            'INSERT INTO profiles (name, role, created_at) VALUES (?, ?, ?)',
            (name, role, datetime.now().isoformat())
        )
        profile_id = c.lastrowid
        conn.commit()
        conn.close()
        
        return {'id': profile_id, 'name': name, 'role': role, 'message': 'Profile created successfully'}, 201

class GestureProcessResource(Resource):
    def post(self):
        data = request.get_json()
        landmarks = data.get('landmarks')
        
        if not landmarks:
            return {'error': 'Landmarks data is required'}, 400
        
        # Use gesture recognizer to classify the gesture
        try:
            # landmarks should be a list of dictionaries with x, y, z
            if isinstance(landmarks, list) and len(landmarks) > 0:
                recognizer = get_gesture_recognizer()
                if recognizer:
                    result = recognizer.classify_gesture(landmarks[0])  # Process first hand
                    return result
                else:
                    # Fallback simple classification if recognizer not available
                    return {
                        'gesture': 'Unknown',
                        'text': 'Gesture recognition not available',
                        'confidence': 0.0
                    }
            else:
                return {'error': 'Invalid landmarks format'}, 400
        except Exception as e:
            print(f"Error in gesture classification: {e}")
            return {'error': str(e)}, 500

class CustomGestureResource(Resource):
    def get(self, gesture_id=None):
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        
        if gesture_id:
            c.execute('SELECT * FROM custom_gestures WHERE id = ?', (gesture_id,))
            gesture = c.fetchone()
            conn.close()
            if gesture:
                return {
                    'id': gesture['id'],
                    'profile_id': gesture['profile_id'],
                    'gesture_name': gesture['gesture_name'],
                    'description': gesture.get('description', ''),
                    'instructions': gesture.get('instructions', ''),
                    'landmarks_data': gesture['landmarks_data'],
                    'created_at': gesture['created_at']
                }
            return {'error': 'Gesture not found'}, 404
        else:
            c.execute('SELECT * FROM custom_gestures ORDER BY created_at DESC')
            gestures = c.fetchall()
            conn.close()
            return [{
                'id': g['id'],
                'profile_id': g['profile_id'],
                'gesture_name': g['gesture_name'],
                'description': g.get('description', ''),
                'instructions': g.get('instructions', ''),
                'landmarks_data': g['landmarks_data'],
                'created_at': g['created_at']
            } for g in gestures]
    
    def post(self):
        data = request.get_json()
        gesture_name = data.get('name')
        description = data.get('description', '')
        instructions = data.get('instructions', '')  # Add instructions field
        landmarks = data.get('landmarks')
        
        if not gesture_name or not landmarks:
            return {'error': 'Gesture name and landmarks are required'}, 400
        
        # Get current profile ID from request or use None
        profile_id = data.get('profile_id')
        
        # Add instructions column if it doesn't exist
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        try:
            c.execute('ALTER TABLE custom_gestures ADD COLUMN instructions TEXT')
        except sqlite3.OperationalError:
            pass  # Column already exists
        
        c.execute(
            'INSERT INTO custom_gestures (profile_id, gesture_name, description, instructions, landmarks_data, created_at) VALUES (?, ?, ?, ?, ?, ?)',
            (profile_id, gesture_name, description, instructions, json.dumps(landmarks), datetime.now().isoformat())
        )
        gesture_id = c.lastrowid
        conn.commit()
        conn.close()
        
        return {
            'id': gesture_id,
            'gesture_name': gesture_name,
            'description': description,
            'message': 'Gesture created successfully'
        }, 201
    
    def put(self, gesture_id):
        data = request.get_json()
        gesture_name = data.get('name')
        description = data.get('description', '')
        instructions = data.get('instructions', '')
        landmarks = data.get('landmarks')
        
        if not gesture_name:
            return {'error': 'Gesture name is required'}, 400
        
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        
        # Add instructions column if it doesn't exist
        try:
            c.execute('ALTER TABLE custom_gestures ADD COLUMN instructions TEXT')
        except sqlite3.OperationalError:
            pass  # Column already exists
        
        # Build update query dynamically
        updates = ['gesture_name = ?', 'description = ?', 'instructions = ?']
        values = [gesture_name, description, instructions]
        
        if landmarks:
            updates.append('landmarks_data = ?')
            values.append(json.dumps(landmarks))
        
        values.append(gesture_id)
        
        query = f'UPDATE custom_gestures SET {", ".join(updates)} WHERE id = ?'
        c.execute(query, values)
        
        if c.rowcount == 0:
            conn.close()
            return {'error': 'Gesture not found'}, 404
        
        conn.commit()
        conn.close()
        
        return {'message': 'Gesture updated successfully'}, 200
    
    def delete(self, gesture_id):
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute('DELETE FROM custom_gestures WHERE id = ?', (gesture_id,))
        
        if c.rowcount == 0:
            conn.close()
            return {'error': 'Gesture not found'}, 404
        
        conn.commit()
        conn.close()
        
        return {'message': 'Gesture deleted successfully'}, 200

class GestureListResource(Resource):
    """Resource for getting all gestures (default + custom)"""
    def get(self):
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        c.execute('SELECT * FROM custom_gestures ORDER BY created_at DESC')
        custom_gestures = c.fetchall()
        conn.close()
        
        return [{
            'id': g['id'],
            'name': g['gesture_name'],
            'description': g.get('description', ''),
            'landmarks_data': g['landmarks_data'],
            'created_at': g['created_at']
        } for g in custom_gestures]

api.add_resource(ProfileResource, '/api/profiles', '/api/profiles/<int:profile_id>')
api.add_resource(GestureProcessResource, '/api/process-gesture')
api.add_resource(CustomGestureResource, '/api/custom-gestures', '/api/custom-gestures/<int:gesture_id>')
api.add_resource(GestureListResource, '/api/gestures')

if __name__ == '__main__':
    app.run(debug=True, port=5000)
