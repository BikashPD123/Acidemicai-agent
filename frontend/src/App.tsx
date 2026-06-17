import { Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import AIChat from './pages/AIChat';
import UploadNotes from './pages/UploadNotes';
import StudyPlanner from './pages/StudyPlanner';
import Subjects from './pages/Subjects';
import ExamPrep from './pages/ExamPrep';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import AppLayout from './components/layout/AppLayout';

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/chat" element={<AIChat />} />
        <Route path="/upload" element={<UploadNotes />} />
        <Route path="/planner" element={<StudyPlanner />} />
        <Route path="/subjects" element={<Subjects />} />
        <Route path="/exam" element={<ExamPrep />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default App;
