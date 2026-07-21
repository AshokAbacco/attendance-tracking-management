import { useMemo, useState } from 'react';
import { createDevice } from '../api';

export default function DeviceSection({ endpoints, devices, refreshDevices }) {
  const [crmEndpointId, setCrmEndpointId] = useState('');
  const [serialNo, setSerialNo] = useState('');
  const [deviceId, setDeviceId] = useState('');
  const [deviceName, setDeviceName] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');

  const duplicateDevice = useMemo(() => {
    if (!serialNo.trim()) return null;
    return devices.find((d) => d.serialNo.trim().toLowerCase() === serialNo.trim().toLowerCase());
  }, [serialNo, devices]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');

    if (!crmEndpointId || !serialNo.trim()) {
      setError('CRM Endpoint and Serial No are required.');
      return;
    }

    if (duplicateDevice) {
      setError(`Serial No "${serialNo}" is already registered to endpoint "${duplicateDevice.crmEndpoint?.crmName}". Each device serial must be unique across the whole system.`);
      return;
    }

    try {
      setSubmitting(true);
      await createDevice({
        crmEndpointId,
        serialNo: serialNo.trim(),
        deviceId: deviceId.trim() || null,
        deviceName: deviceName.trim() || null,
        location: location.trim() || null,
      });
      setSuccess(`Device "${serialNo}" registered successfully.`);
      setSerialNo(''); setDeviceId(''); setDeviceName(''); setLocation('');
      await refreshDevices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register device.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredDevices = useMemo(() => {
    if (!search.trim()) return devices;
    const q = search.trim().toLowerCase();
    return devices.filter((d) =>
      d.serialNo?.toLowerCase().includes(q) ||
      d.deviceId?.toLowerCase().includes(q) ||
      d.deviceName?.toLowerCase().includes(q) ||
      d.crmEndpoint?.crmName?.toLowerCase().includes(q)
    );
  }, [search, devices]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-fit">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Add Biometric Device</h2>
        <p className="text-sm text-slate-500 mb-4">
          A school (or company/restaurant/hospital) can have many devices — Main Gate, Staff Room, Office, Library — all pointing to the same endpoint below.
        </p>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-md px-3 py-2 mb-4">{error}</div>}
        {success && <div className="bg-green-50 text-green-700 text-sm rounded-md px-3 py-2 mb-4">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">CRM Endpoint (Customer) *</label>
            <select value={crmEndpointId} onChange={(e) => setCrmEndpointId(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
              <option value="">Select endpoint...</option>
              {endpoints.map((e) => <option key={e.id} value={e.id}>{e.crmName} ({e.crmType?.name})</option>)}
            </select>
            {endpoints.length === 0 && <p className="text-xs text-amber-600 mt-1">Create a CRM Endpoint first (in the Endpoints tab).</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Serial No *</label>
            <input type="text" value={serialNo} onChange={(e) => setSerialNo(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="RSS202510129588" />
            {duplicateDevice && (
              <p className="text-xs text-red-600 mt-1">
                Already registered to "{duplicateDevice.crmEndpoint?.crmName}" — serials must be unique.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Device No / ID</label>
              <input type="text" value={deviceId} onChange={(e) => setDeviceId(e.target.value)}
                className="w-full border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Device Name</label>
              <input type="text" value={deviceName} onChange={(e) => setDeviceName(e.target.value)}
                className="w-full border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Main Gate" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
            <input type="text" value={location} onChange={(e) => setLocation(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Bengaluru" />
          </div>

          <button type="submit" disabled={submitting || !!duplicateDevice}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium rounded-md px-4 py-2 transition-colors">
            {submitting ? 'Saving...' : 'Save Device'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-800">Registered Devices ({filteredDevices.length})</h2>
        </div>

        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by Serial No, Device ID, Name, or Endpoint..."
          className="w-full border border-slate-300 rounded-md px-3 py-2 mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />

        <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-slate-500 border-b border-slate-200 sticky top-0 bg-white">
              <tr>
                <th className="py-2 pr-4">Serial No</th><th className="py-2 pr-4">Device ID</th>
                <th className="py-2 pr-4">Name</th><th className="py-2 pr-4">Location</th>
                <th className="py-2 pr-4">Endpoint</th><th className="py-2 pr-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredDevices.map((d) => (
                <tr key={d.id} className="border-b border-slate-100">
                  <td className="py-2 pr-4 font-mono text-xs text-slate-800">{d.serialNo}</td>
                  <td className="py-2 pr-4 text-slate-500">{d.deviceId || '—'}</td>
                  <td className="py-2 pr-4 text-slate-500">{d.deviceName || '—'}</td>
                  <td className="py-2 pr-4 text-slate-500">{d.location || '—'}</td>
                  <td className="py-2 pr-4 text-slate-500">{d.crmEndpoint?.crmName || '—'}</td>
                  <td className="py-2 pr-4">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs ${d.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      {d.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredDevices.length === 0 && (
                <tr><td colSpan={6} className="py-4 text-center text-slate-400">No devices found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}