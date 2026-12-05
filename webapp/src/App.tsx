import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import ScannerPage from './pages/ScannerPage';
import AssistantPage from './pages/AssistantPage';
import Wellness from './pages/Wellness';
import ModeratorStudio from './pages/ModeratorStudio';
import CommunityIntelligence from './pages/CommunityIntelligence';
import Settings from './pages/Settings';

function App() {
  return (
    <Routes>
      {/* Landing page — standalone, outside AppLayout */}
      <Route path="/" element={<Landing />} />

      {/* App routes — inside sidebar/header layout */}
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/scanner" element={<ScannerPage />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/wellness" element={<Wellness />} />
        <Route path="/moderator" element={<ModeratorStudio />} />
        <Route path="/community" element={<CommunityIntelligence />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default App;
