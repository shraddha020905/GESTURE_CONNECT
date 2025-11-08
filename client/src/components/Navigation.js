import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

/**
 * Navigation Component
 * 
 * Provides a clean navigation bar/tabs to switch between different interfaces:
 * - Gesture Detection (Child Dashboard)
 * - Learn Signs (Learner Interface)
 * - Gesture Creator (Caretaker/Teacher Interface)
 */
const Navigation = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    {
      path: '/child-dashboard',
      label: 'Gesture Detection',
      icon: '👶',
      description: 'Detect and speak gestures'
    },
    {
      path: '/learn-signs',
      label: 'Learn Signs',
      icon: '📚',
      description: 'Search and learn gestures'
    },
    {
      path: '/gesture-creator',
      label: 'Gesture Creator',
      icon: '✏️',
      description: 'Create custom gestures'
    }
  ];

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="bg-white shadow-lg rounded-lg p-4 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Logo/Title */}
        <div 
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => navigate('/')}
        >
          <span className="text-3xl">🤟</span>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Gesture Connect</h2>
            <p className="text-xs text-gray-500">Sign Language Communication</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`px-4 py-2 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                isActive(item.path)
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              title={item.description}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          ))}
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
          >
            🏠 Home
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;

