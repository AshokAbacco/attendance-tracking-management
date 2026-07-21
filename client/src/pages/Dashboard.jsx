import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCrmTypes, getEndpoints, getDevices } from '../api';
import CrmTypeSection from '../components/CrmTypeSection';
import EndpointSection from '../components/EndpointSection';
import DeviceSection from '../components/DeviceSection';

const TABS = [
  { key: 'crmTypes', label: 'CRM Types' },
  { key: 'endpoints', label: 'CRM Endpoints' },
  { key: 'devices', label: 'Biometric Devices' },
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

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Attendance Gateway Admin</h1>
          <p className="text-sm text-slate-500">Manage CRM types, endpoints, and devices</p>
        </div>
        <button onClick={handleLogout}
          className="text-sm text-slate-500 hover:text-slate-800 border border-slate-300 rounded-md px-3 py-1.5 transition-colors">
          Log out
        </button>
      </header>

      <nav className="bg-white border-b border-slate-200 px-6">
        <div className="flex gap-1">
          {TABS.map((tab) => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="p-6 max-w-6xl mx-auto">
        {loading && <p className="text-slate-500">Loading...</p>}
        {loadError && <div className="bg-red-50 text-red-600 text-sm rounded-md px-4 py-3 mb-4">{loadError}</div>}

        {!loading && !loadError && (
          <>
            {activeTab === 'crmTypes' && <CrmTypeSection crmTypes={crmTypes} refreshCrmTypes={refreshCrmTypes} />}
            {activeTab === 'endpoints' && <EndpointSection crmTypes={crmTypes} endpoints={endpoints} refreshEndpoints={refreshEndpoints} />}
            {activeTab === 'devices' && <DeviceSection endpoints={endpoints} devices={devices} refreshDevices={refreshDevices} />}
          </>
        )}
      </main>
    </div>
  );
}