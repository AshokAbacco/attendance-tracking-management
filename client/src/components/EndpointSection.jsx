import { useState } from 'react';
import { createEndpoint } from '../api';

const LinkIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M9 17H7a5 5 0 1 1 0-10h2M15 7h2a5 5 0 1 1 0 10h-2M8 12h8" />
  </svg>
);

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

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
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-fit">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-9 h-9 rounded-lg bg-[#12B7A3]/10 text-[#0E8E7E] flex items-center justify-center">
            <LinkIcon />
          </div>
          <h2 className="font-['Space_Grotesk',_sans-serif] text-lg text-slate-800">Add CRM Endpoint</h2>
        </div>
        <p className="text-sm text-slate-500 mb-5 mt-2">
          One customer (e.g. "Fezeelah School") gets one endpoint here. Every device belonging to that customer links to this same endpoint.
        </p>

        {error && (
          <div className="bg-red-50 text-red-700 text-sm rounded-lg px-3 py-2.5 mb-4 border border-red-100">{error}</div>
        )}
        {success && (
          <div className="bg-[#12B7A3]/10 text-[#0E8E7E] text-sm rounded-lg px-3 py-2.5 mb-4 border border-[#12B7A3]/20">{success}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1.5">CRM Type *</label>
            <select value={crmTypeId} onChange={(e) => setCrmTypeId(e.target.value)}
              className="w-full border border-slate-200 bg-white rounded-lg px-3.5 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#12B7A3]/40 focus:border-[#12B7A3] transition-colors">
              <option value="">Select CRM Type...</option>
              {crmTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            {crmTypes.length === 0 && <p className="text-xs text-amber-600 mt-1.5">Create a CRM Type first (in the CRM Types tab).</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1.5">Customer / CRM Name *</label>
            <input type="text" value={crmName} onChange={(e) => setCrmName(e.target.value)}
              className="w-full border border-slate-200 bg-white rounded-lg px-3.5 py-2.5 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#12B7A3]/40 focus:border-[#12B7A3] transition-colors"
              placeholder="Fezeelah School CRM" />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1.5">Endpoint URL *</label>
            <input type="text" value={endpointUrl} onChange={(e) => setEndpointUrl(e.target.value)}
              className="w-full border border-slate-200 bg-white rounded-lg px-3.5 py-2.5 font-mono text-sm text-slate-800 placeholder:text-slate-400 placeholder:font-['Inter',_sans-serif] focus:outline-none focus:ring-2 focus:ring-[#12B7A3]/40 focus:border-[#12B7A3] transition-colors"
              placeholder="https://abacco-hr-crm.onrender.com/api/hr-biometric/punch" />
          </div>

          <button type="submit" disabled={submitting}
            className="flex items-center justify-center gap-2 bg-[#0E1526] hover:bg-[#182238] disabled:opacity-50 text-white font-medium rounded-lg px-4 py-2.5 transition-colors">
            {!submitting && <PlusIcon />}
            {submitting ? 'Saving...' : 'Save Endpoint'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-['Space_Grotesk',_sans-serif] text-lg text-slate-800">Existing Endpoints</h2>
          <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-500">{endpoints.length}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-slate-400 text-xs uppercase tracking-wide border-b border-slate-200">
              <tr>
                <th className="py-2 pr-4 font-medium">CRM Name</th>
                <th className="py-2 pr-4 font-medium">Type</th>
                <th className="py-2 pr-4 font-medium">URL</th>
                <th className="py-2 pr-4 font-medium">Devices</th>
              </tr>
            </thead>
            <tbody>
              {endpoints.map((e) => (
                <tr key={e.id} className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors">
                  <td className="py-2.5 pr-4 font-medium text-slate-800">{e.crmName}</td>
                  <td className="py-2.5 pr-4">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{e.crmType?.name || '—'}</span>
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-xs text-slate-500 max-w-xs truncate" title={e.endpointUrl}>{e.endpointUrl}</td>
                  <td className="py-2.5 pr-4 text-slate-500 font-mono">{e.devices?.length ?? 0}</td>
                </tr>
              ))}
              {endpoints.length === 0 && (
                <tr><td colSpan={4} className="py-8 text-center text-slate-400 text-sm">No endpoints yet — add one on the left.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}