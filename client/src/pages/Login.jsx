import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Username and password are required.');
      return;
    }

    try {
      setSubmitting(true);
      const { token, admin } = await login(username.trim(), password);
      sessionStorage.setItem('token', token);
      sessionStorage.setItem('admin', JSON.stringify(admin));
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        (err.message?.includes('Network')
          ? 'Cannot reach the backend. Is it running on http://localhost:5000?'
          : 'Login failed.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-xl p-8 w-full max-w-sm space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Attendance Gateway</h1>
          <p className="text-sm text-slate-500 mt-1">Admin panel login</p>
        </div>

        {error && <div className="bg-red-50 text-red-600 text-sm rounded-md px-3 py-2">{error}</div>}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
          <input type="text" value={username} onChange={(e) => setUsername(e.target.value)}
            className="w-full border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="admin@gmail.com" autoFocus />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="••••••••" />
        </div>

        <button type="submit" disabled={submitting}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium rounded-md py-2 transition-colors">
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </div>
  );
}