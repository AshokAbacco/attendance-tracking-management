import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCrmTypes, getEndpoints, getDevices } from '../api';
import CrmTypeSection from '../components/CrmTypeSection';
import EndpointSection from '../components/EndpointSection';
import DeviceSection from '../components/DeviceSection';

const BuildingIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M4 21V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v17M14 21v-9a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v9" />
    <path d="M4 21h16M7 7h2M7 11h2M7 15h2" />
  </svg>
);

const LinkIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M9 17H7a5 5 0 1 1 0-10h2M15 7h2a5 5 0 1 1 0 10h-2M8 12h8" />
  </svg>
);

const ScanIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M4 8V6a2 2 0 0 1 2-2h2M20 8V6a2 2 0 0 0-2-2h-2M4 16v2a2 2 0 0 0 2 2h2M20 16v2a2 2 0 0 1-2 2h-2" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const SignalMark = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
    <circle cx="20" cy="20" r="17" stroke="#1F3A3A" strokeWidth="1.5" />
    <circle cx="20" cy="20" r="11.5" stroke="#12B7A3" strokeWidth="1.5" opacity="0.55" />
    <circle cx="20" cy="20" r="6" stroke="#12B7A3" strokeWidth="1.8" />
    <circle cx="20" cy="20" r="1.8" fill="#12B7A3" />
  </svg>
);

const TABS = [
  { key: 'crmTypes', label: 'CRM Types', icon: BuildingIcon },
  { key: 'endpoints', label: 'CRM Endpoints', icon: LinkIcon },
  { key: 'devices', label: 'Biometric Devices', icon: ScanIcon },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('crmTypes');
  const [crmTypes, setCrmTypes] = useState([]);
  const [endpoints, setEndpoints] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const refreshCrmTypes = useCallback(async () => setCrmTypes(await getCrmTypes()), []);
  const refreshEndpoints = useCallback(async () => setEndpoints(await getEndpoints()), []);
  const refreshDevices = useCallback(async () => setDevices(await getDevices()), []);

  const loadAll = useCallback(async () => {
    setLoading(true); setLoadError('');
    try {
      const [ct, ep, dv] = await Promise.all([getCrmTypes(), getEndpoints(), getDevices()]);
      setCrmTypes(ct); setEndpoints(ep); setDevices(dv);
    } catch (err) {
      setLoadError(
        err.message?.includes('Network')
          ? 'Cannot reach the backend. Is it running on http://localhost:5000?'
          : err.response?.data?.message || 'Failed to load data.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const handleLogout = () => {
    sessionStorage.removeItem('isLoggedIn');
    navigate('/');
  };

  const activeDevices = devices.filter((d) => d.isActive).length;
  const counts = {
    crmTypes: crmTypes.length,
    endpoints: endpoints.length,
    devices: devices.length,
  };

  return (
    <div className="min-h-screen flex bg-[#F7F8FA] font-['Inter',_sans-serif]">
      <style>{`
        @keyframes pulseDot {
          0%, 100% { box-shadow: 0 0 0 0 rgba(18,183,163,0.45); }
          50% { box-shadow: 0 0 0 5px rgba(18,183,163,0); }
        }
        .pulse-dot { animation: pulseDot 2s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .pulse-dot { animation: none; } }
      `}</style>

      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-[#0E1526] flex flex-col">
        <div className="flex items-center gap-2.5 px-5 h-16 border-b border-white/5">
          <SignalMark />
          <span className="text-slate-100 font-['Space_Grotesk',_sans-serif] text-sm leading-tight">
            Attendance<br />Gateway
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#12B7A3]/10 text-[#12B7A3] border border-[#12B7A3]/25'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon />
                {tab.label}
                <span
                  className={`ml-auto text-xs font-mono px-1.5 py-0.5 rounded ${
                    isActive ? 'bg-[#12B7A3]/15 text-[#12B7A3]' : 'bg-white/5 text-slate-500'
                  }`}
                >
                  {counts[tab.key]}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="px-3 pb-4">
          <div className="flex items-center gap-2 px-3 py-2 mb-3 text-xs font-mono text-slate-500">
            <span className="pulse-dot w-1.5 h-1.5 rounded-full bg-[#12B7A3]" />
            {activeDevices} of {devices.length} devices active
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
            Log out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center px-8">
          <h1 className="font-['Space_Grotesk',_sans-serif] text-lg text-slate-800">
            {TABS.find((t) => t.key === activeTab)?.label}
          </h1>
        </header>

        <main className="flex-1 p-8 max-w-6xl w-full mx-auto">
          {loading && (
            <div className="flex items-center gap-2 text-slate-500 text-sm">
              <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.2" />
                <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
              Loading...
            </div>
          )}

          {loadError && (
            <div className="flex items-start gap-2 bg-red-50 text-red-700 text-sm rounded-lg px-4 py-3 mb-4 border border-red-100">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                className="shrink-0 mt-0.5">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v5M12 16h.01" />
              </svg>
              <span>{loadError}</span>
            </div>
          )}

          {!loading && !loadError && (
            <>
              {activeTab === 'crmTypes' && <CrmTypeSection crmTypes={crmTypes} refreshCrmTypes={refreshCrmTypes} />}
              {activeTab === 'endpoints' && <EndpointSection crmTypes={crmTypes} endpoints={endpoints} refreshEndpoints={refreshEndpoints} />}
              {activeTab === 'devices' && <DeviceSection endpoints={endpoints} devices={devices} refreshDevices={refreshDevices} />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}