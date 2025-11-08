import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const LandingPage = () => {
  const navigate = useNavigate();
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [selectedRole, setSelectedRole] = useState('');

  const handleCreateProfile = () => {
    setShowProfileForm(true);
  };

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
  };

  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    if (!profileName || !selectedRole) {
      alert('Please enter your name and select a role');
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/api/profiles', {
        name: profileName,
        role: selectedRole
      }, {
        timeout: 5000,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      // Check if response is successful
      if (response.data && response.data.id) {
        // Store profile ID in localStorage
        localStorage.setItem('currentProfile', JSON.stringify(response.data));

        // Navigate based on role
        if (selectedRole === 'child') {
          navigate('/child-dashboard');
        } else if (selectedRole === 'learner') {
          navigate('/learn-signs');
        } else if (selectedRole === 'caretaker') {
          navigate('/gesture-creator');
        }
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Error creating profile:', error);
      if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
        alert('Cannot connect to server. Please make sure the backend server is running on port 5000.');
      } else {
        alert('Failed to create profile: ' + (error.response?.data?.error || error.message || 'Please try again.'));
      }
    }
  };

  const handleContinue = () => {
    const savedProfile = localStorage.getItem('currentProfile');
    if (savedProfile) {
      const profile = JSON.parse(savedProfile);
      if (profile.role === 'child') {
        navigate('/child-dashboard');
      } else if (profile.role === 'learner') {
        navigate('/learn-signs');
      } else if (profile.role === 'caretaker') {
        navigate('/gesture-creator');
      } else {
        alert('Dashboard for this role coming soon!');
      }
    } else {
      alert('No saved profile found. Please create a new profile.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-2xl p-8 md:p-12">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            🤟 Gesture Connect
          </h1>
          <p className="text-xl text-gray-600">
            Bridging communication through sign language
          </p>
        </div>

        {!showProfileForm ? (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleCreateProfile}
                className="px-8 py-4 bg-indigo-600 text-white rounded-lg font-semibold text-lg hover:bg-indigo-700 transition-colors shadow-lg"
              >
                Create Profile
              </button>
              <button
                onClick={handleContinue}
                className="px-8 py-4 bg-gray-200 text-gray-800 rounded-lg font-semibold text-lg hover:bg-gray-300 transition-colors shadow-lg"
              >
                Continue
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitProfile} className="space-y-6">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Enter Your Name
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Your name"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-4">
                Select Your Role
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => handleRoleSelect('child')}
                  className={`p-6 border-2 rounded-lg transition-all ${
                    selectedRole === 'child'
                      ? 'border-indigo-600 bg-indigo-50 shadow-lg'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-4xl mb-2">👶</div>
                  <div className="font-semibold text-gray-800">Child</div>
                  <div className="text-sm text-gray-600 mt-1">
                    Sign language user
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleSelect('learner')}
                  className={`p-6 border-2 rounded-lg transition-all ${
                    selectedRole === 'learner'
                      ? 'border-indigo-600 bg-indigo-50 shadow-lg'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-4xl mb-2">🧠</div>
                  <div className="font-semibold text-gray-800">Learner</div>
                  <div className="text-sm text-gray-600 mt-1">
                    Learning sign language
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleSelect('caretaker')}
                  className={`p-6 border-2 rounded-lg transition-all ${
                    selectedRole === 'caretaker'
                      ? 'border-indigo-600 bg-indigo-50 shadow-lg'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-4xl mb-2">❤</div>
                  <div className="font-semibold text-gray-800">Caretaker</div>
                  <div className="text-sm text-gray-600 mt-1">
                    Supporting communication
                  </div>
                </button>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
              >
                Start
              </button>
              <button
                type="button"
                onClick={() => setShowProfileForm(false)}
                className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default LandingPage;

