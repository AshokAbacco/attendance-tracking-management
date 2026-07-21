import { useState } from 'react';
import { createCrmType } from '../api';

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
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Add CRM Type</h2>
        <p className="text-sm text-slate-500 mb-4">
          e.g. School, Company, Restaurant, Hospital, Hotel — new types can be added anytime, no code changes needed.
        </p>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-md px-3 py-2 mb-4">{error}</div>}
        {success && <div className="bg-green-50 text-green-700 text-sm rounded-md px-3 py-2 mb-4">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="School" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Optional" />
          </div>
          <button type="submit" disabled={submitting}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium rounded-md px-4 py-2 transition-colors">
            {submitting ? 'Saving...' : 'Save CRM Type'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Existing CRM Types ({crmTypes.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-slate-500 border-b border-slate-200">
              <tr><th className="py-2 pr-4">Name</th><th className="py-2 pr-4">Description</th><th className="py-2 pr-4">Status</th></tr>
            </thead>
            <tbody>
              {crmTypes.map((t) => (
                <tr key={t.id} className="border-b border-slate-100">
                  <td className="py-2 pr-4 font-medium text-slate-800">{t.name}</td>
                  <td className="py-2 pr-4 text-slate-500">{t.description || '—'}</td>
                  <td className="py-2 pr-4">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs ${t.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      {t.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))}
              {crmTypes.length === 0 && (
                <tr><td colSpan={3} className="py-4 text-center text-slate-400">No CRM types yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}