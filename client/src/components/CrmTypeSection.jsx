import { useState } from 'react';
import { createCrmType } from '../api';

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const BuildingIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M4 21V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v17M14 21v-9a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v9" />
    <path d="M4 21h16M7 7h2M7 11h2M7 15h2" />
  </svg>
);

const StatusPill = ({ active }) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${
      active ? 'bg-[#12B7A3]/10 text-[#0E8E7E]' : 'bg-slate-100 text-slate-500'
    }`}
  >
    <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-[#12B7A3] pulse-dot' : 'bg-slate-400'}`} />
    {active ? 'Active' : 'Inactive'}
  </span>
);

export default function CrmTypeSection({ crmTypes, refreshCrmTypes }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');

    if (!name.trim()) {
      setError('CRM Type name is required (e.g. School, Company, Restaurant, Hospital).');
      return;
    }

    const duplicate = crmTypes.some((t) => t.name.trim().toLowerCase() === name.trim().toLowerCase());
    if (duplicate) {
      setError(`A CRM Type named "${name}" already exists.`);
      return;
    }

    try {
      setSubmitting(true);
      await createCrmType({ name: name.trim(), description: description.trim() || null });
      setSuccess(`CRM Type "${name}" created successfully.`);
      setName(''); setDescription('');
      await refreshCrmTypes();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create CRM Type.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <style>{`
        @keyframes pulseDot {
          0%, 100% { box-shadow: 0 0 0 0 rgba(18,183,163,0.45); }
          50% { box-shadow: 0 0 0 4px rgba(18,183,163,0); }
        }
        .pulse-dot { animation: pulseDot 2s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .pulse-dot { animation: none; } }
      `}</style>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-fit">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-9 h-9 rounded-lg bg-[#12B7A3]/10 text-[#0E8E7E] flex items-center justify-center">
            <BuildingIcon />
          </div>
          <h2 className="font-['Space_Grotesk',_sans-serif] text-lg text-slate-800">Add CRM Type</h2>
        </div>
        <p className="text-sm text-slate-500 mb-5 mt-2">
          e.g. School, Company, Restaurant, Hospital, Hotel — new types can be added anytime, no code changes needed.
        </p>

        {error && (
          <div className="bg-red-50 text-red-700 text-sm rounded-lg px-3 py-2.5 mb-4 border border-red-100">{error}</div>
        )}
        {success && (
          <div className="bg-[#12B7A3]/10 text-[#0E8E7E] text-sm rounded-lg px-3 py-2.5 mb-4 border border-[#12B7A3]/20">{success}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1.5">Name *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)}
              className="w-full border border-slate-200 bg-white rounded-lg px-3.5 py-2.5 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#12B7A3]/40 focus:border-[#12B7A3] transition-colors"
              placeholder="School" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1.5">Description</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-slate-200 bg-white rounded-lg px-3.5 py-2.5 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#12B7A3]/40 focus:border-[#12B7A3] transition-colors"
              placeholder="Optional" />
          </div>
          <button type="submit" disabled={submitting}
            className="flex items-center justify-center gap-2 bg-[#0E1526] hover:bg-[#182238] disabled:opacity-50 text-white font-medium rounded-lg px-4 py-2.5 transition-colors">
            {!submitting && <PlusIcon />}
            {submitting ? 'Saving...' : 'Save CRM Type'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-['Space_Grotesk',_sans-serif] text-lg text-slate-800">Existing CRM Types</h2>
          <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-500">{crmTypes.length}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-slate-400 text-xs uppercase tracking-wide border-b border-slate-200">
              <tr><th className="py-2 pr-4 font-medium">Name</th><th className="py-2 pr-4 font-medium">Description</th><th className="py-2 pr-4 font-medium">Status</th></tr>
            </thead>
            <tbody>
              {crmTypes.map((t) => (
                <tr key={t.id} className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors">
                  <td className="py-2.5 pr-4 font-medium text-slate-800">{t.name}</td>
                  <td className="py-2.5 pr-4 text-slate-500">{t.description || '—'}</td>
                  <td className="py-2.5 pr-4"><StatusPill active={t.isActive} /></td>
                </tr>
              ))}
              {crmTypes.length === 0 && (
                <tr><td colSpan={3} className="py-8 text-center text-slate-400 text-sm">No CRM types yet — add one on the left.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}