import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import ChildDashboard from './pages/ChildDashboard';
import LearnSigns from './pages/LearnSigns';
import GestureCreator from './pages/GestureCreator';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/child-dashboard" element={<ChildDashboard />} />
          <Route path="/learn-signs" element={<LearnSigns />} />
          <Route path="/gesture-creator" element={<GestureCreator />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
