import { useState } from 'react';
import { createEndpoint } from '../api';

export default function EndpointSection({ crmTypes, endpoints, refreshEndpoints }) {
  const [crmTypeId, setCrmTypeId] = useState('');
  const [crmName, setCrmName] = useState('');
  const [endpointUrl, setEndpointUrl] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');

    if (!crmTypeId || !crmName.trim() || !endpointUrl.trim()) {
      setError('CRM Type, CRM Name, and Endpoint URL are all required.');
      return;
    }

    try {
      new URL(endpointUrl.trim());
    } catch {
      setError('Endpoint URL must be a valid URL (e.g. https://your-crm.com/api/punch).');
      return;
    }

    const duplicate = endpoints.some((e) => e.endpointUrl.trim().toLowerCase() === endpointUrl.trim().toLowerCase());
    if (duplicate) {
      setError('An endpoint with this exact URL is already registered.');
      return;
    }

    try {
      setSubmitting(true);
      await createEndpoint({ crmTypeId, crmName: crmName.trim(), endpointUrl: endpointUrl.trim() });
      setSuccess(`Endpoint "${crmName}" created successfully.`);
      setCrmName(''); setEndpointUrl(''); setCrmTypeId('');
      await refreshEndpoints();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create endpoint.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Add CRM Endpoint</h2>
        <p className="text-sm text-slate-500 mb-4">
          One customer (e.g. "Fezeelah School") gets one endpoint here. Every device belonging to that customer links to this same endpoint.
        </p>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-md px-3 py-2 mb-4">{error}</div>}
        {success && <div className="bg-green-50 text-green-700 text-sm rounded-md px-3 py-2 mb-4">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">CRM Type *</label>
            <select value={crmTypeId} onChange={(e) => setCrmTypeId(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
              <option value="">Select CRM Type...</option>
              {crmTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            {crmTypes.length === 0 && <p className="text-xs text-amber-600 mt-1">Create a CRM Type first (in the CRM Types tab).</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Customer / CRM Name *</label>
            <input type="text" value={crmName} onChange={(e) => setCrmName(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Fezeelah School CRM" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Endpoint URL *</label>
            <input type="text" value={endpointUrl} onChange={(e) => setEndpointUrl(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="https://abacco-hr-crm.onrender.com/api/hr-biometric/punch" />
          </div>

          <button type="submit" disabled={submitting}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium rounded-md px-4 py-2 transition-colors">
            {submitting ? 'Saving...' : 'Save Endpoint'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Existing Endpoints ({endpoints.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-slate-500 border-b border-slate-200">
              <tr><th className="py-2 pr-4">CRM Name</th><th className="py-2 pr-4">Type</th><th className="py-2 pr-4">URL</th><th className="py-2 pr-4">Devices</th></tr>
            </thead>
            <tbody>
              {endpoints.map((e) => (
                <tr key={e.id} className="border-b border-slate-100">
                  <td className="py-2 pr-4 font-medium text-slate-800">{e.crmName}</td>
                  <td className="py-2 pr-4 text-slate-500">{e.crmType?.name || '—'}</td>
                  <td className="py-2 pr-4 text-slate-500 max-w-xs truncate" title={e.endpointUrl}>{e.endpointUrl}</td>
                  <td className="py-2 pr-4 text-slate-500">{e.devices?.length ?? 0}</td>
                </tr>
              ))}
              {endpoints.length === 0 && (
                <tr><td colSpan={4} className="py-4 text-center text-slate-400">No endpoints yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}