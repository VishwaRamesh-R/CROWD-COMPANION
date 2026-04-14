import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CrowdProvider } from './context/CrowdContext';
import { Navbar } from './components/Navbar';
import { LandingPage } from './pages/LandingPage';
import { MapPage } from './pages/MapPage';
import { NavigatePage } from './pages/NavigatePage';
import { QueuesPage } from './pages/QueuesPage';
import { AdminDashboard } from './pages/AdminDashboard';

export default function App() {
  return (
    <CrowdProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/"          element={<LandingPage />} />
          <Route path="/map"       element={<MapPage />} />
          <Route path="/navigate"  element={<NavigatePage />} />
          <Route path="/queues"    element={<QueuesPage />} />
          <Route path="/dashboard" element={<AdminDashboard />} />
        </Routes>
      </BrowserRouter>
    </CrowdProvider>
  );
}
