import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Overview from './pages/Overview';
import Onboard from './pages/Onboard';
import Assets from './pages/Assets';
import Alerts from './pages/Alerts';
import Incidents from './pages/Incidents';
import Predictions from './pages/Predictions';
import AIAssistant from './pages/AIAssistant';
import Automation from './pages/Automation';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import Audit from './pages/Audit';

export default function App() {
    return (
        <BrowserRouter>
            <div className="app-layout">
                <Sidebar />
                <div className="main-area">
                    <TopBar />
                    <div className="page-content">
                        <Routes>
                            <Route path="/" element={<Navigate to="/overview" replace />} />
                            <Route path="/overview" element={<Overview />} />
                            <Route path="/onboard" element={<Onboard />} />
                            <Route path="/assets" element={<Assets />} />
                            <Route path="/alerts" element={<Alerts />} />
                            <Route path="/incidents" element={<Incidents />} />
                            <Route path="/predictions" element={<Predictions />} />
                            <Route path="/ai-assistant" element={<AIAssistant />} />
                            <Route path="/automation" element={<Automation />} />
                            <Route path="/analytics" element={<Analytics />} />
                            <Route path="/settings" element={<Settings />} />
                            <Route path="/audit" element={<Audit />} />
                        </Routes>
                    </div>
                </div>
            </div>
        </BrowserRouter>
    );
}
