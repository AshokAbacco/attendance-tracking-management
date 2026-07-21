import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api';

const EyeIcon = ({ open }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round">
    {open ? (
      <>
        <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ) : (
      <>
        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a19.6 19.6 0 0 1 4.22-5.18M9.9 4.24A9.13 9.13 0 0 1 12 4c7 0 11 7 11 7a19.4 19.4 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24" />
        <path d="M1 1l22 22" />
      </>
    )}
  </svg>
);

// Fingerprint-inspired concentric arc mark — echoes a biometric scan
const SignalMark = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
    <circle cx="20" cy="20" r="17" stroke="#1F3A3A" strokeWidth="1.5" />
    <circle cx="20" cy="20" r="11.5" stroke="#12B7A3" strokeWidth="1.5" opacity="0.55" />
    <circle cx="20" cy="20" r="6" stroke="#12B7A3" strokeWidth="1.8" />
    <circle cx="20" cy="20" r="1.8" fill="#12B7A3" />
  </svg>
);

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="min-h-screen flex bg-[#0E1526] font-['Inter',_sans-serif]">
      {/* Left panel — brand / signature scan-line motif */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-12">
        <style>{`
          @keyframes scanSweep {
            0% { transform: translateY(-10%); opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { transform: translateY(110%); opacity: 0; }
          }
          @keyframes pulseDot {
            0%, 100% { box-shadow: 0 0 0 0 rgba(18,183,163,0.5); }
            50% { box-shadow: 0 0 0 6px rgba(18,183,163,0); }
          }
          .scan-line { animation: scanSweep 4.5s ease-in-out infinite; }
          .pulse-dot { animation: pulseDot 2s ease-in-out infinite; }
          @media (prefers-reduced-motion: reduce) {
            .scan-line, .pulse-dot { animation: none; }
          }
        `}</style>

        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(#12B7A3 1px, transparent 1px), linear-gradient(90deg, #12B7A3 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
        <div className="scan-line absolute left-0 right-0 h-24 bg-gradient-to-b from-transparent via-[#12B7A3]/10 to-transparent pointer-events-none" />

        <div className="relative flex items-center gap-3">
          <SignalMark />
          <span className="text-slate-200 font-['Space_Grotesk',_sans-serif] text-lg tracking-tight">
            Attendance Gateway
          </span>
        </div>

        <div className="relative max-w-md">
          <p className="text-[#12B7A3] text-xs font-mono tracking-widest uppercase mb-3">
            System status — online
          </p>
          <h1 className="font-['Space_Grotesk',_sans-serif] text-4xl text-slate-100 leading-tight mb-4">
            Every punch, every device,
            <br />one gateway.
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Route biometric attendance from any customer's device into their own CRM —
            configured once, running quietly in the background.
          </p>
        </div>

        <div className="relative flex items-center gap-2 text-xs text-slate-500 font-mono">
          <span className="pulse-dot w-1.5 h-1.5 rounded-full bg-[#12B7A3]" />
          <span>Listening for punch events</span>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center bg-[#F7F8FA] px-6 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <SignalMark size={32} />
            <span className="text-slate-800 font-['Space_Grotesk',_sans-serif] text-lg">
              Attendance Gateway
            </span>
          </div>

          <h2 className="font-['Space_Grotesk',_sans-serif] text-2xl text-slate-900 mb-1">
            Admin sign in
          </h2>
          <p className="text-sm text-slate-500 mb-8">
            Manage CRM types, endpoints, and devices.
          </p>

          {error && (
            <div className="flex items-start gap-2 bg-red-50 text-red-700 text-sm rounded-lg px-3 py-2.5 mb-5 border border-red-100">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                className="shrink-0 mt-0.5">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v5M12 16h.01" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <div className="mb-5">
            <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1.5">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border border-slate-200 bg-white rounded-lg px-3.5 py-2.5 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#12B7A3]/40 focus:border-[#12B7A3] transition-colors"
              placeholder="admin@gmail.com"
              autoFocus
            />
          </div>

          <div className="mb-6">
            <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-slate-200 bg-white rounded-lg px-3.5 py-2.5 pr-11 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#12B7A3]/40 focus:border-[#12B7A3] transition-colors"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-0 top-0 h-full px-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#0E1526] hover:bg-[#182238] disabled:opacity-50 text-white font-medium rounded-lg py-2.5 transition-colors flex items-center justify-center gap-2"
          >
            {submitting && (
              <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
                <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            )}
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}