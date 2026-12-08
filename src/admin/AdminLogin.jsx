import React, { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Award, Lock } from 'lucide-react';
import { useAdminAuth } from './AdminAuth';
import { IMAGES } from '../data/images';
import { input, btn, ErrorNote } from './ui';

export default function AdminLogin() {
  const { admin, login } = useAdminAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (admin) return <Navigate to={location.state?.from || '/admin'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#FAF8F4]">
      <div className="relative hidden lg:block overflow-hidden">
        <img src={IMAGES.libraryHall} alt="" className="absolute inset-0 w-full h-full object-cover animate-kenburns" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1C2D] via-[#0B1C2D]/70 to-[#0B1C2D]/40" />
        <div className="absolute bottom-12 left-12 right-12 text-white">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E2BE53]">Nexus Book Awards</p>
          <h1 className="font-serif text-5xl font-bold mt-2 leading-tight">Awards administration</h1>
          <p className="text-white/70 mt-3 max-w-md">Review entries, download manuscripts, update decisions and keep authors informed.</p>
        </div>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm space-y-5 hero-in">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#0B1C2D] border-2 border-[#C59B27] flex items-center justify-center">
              <Award className="w-6 h-6 text-[#C59B27]" />
            </div>
            <div>
              <p className="font-serif text-2xl font-bold text-[#0B1C2D] leading-none">NEXUS</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9E7918] mt-1">Admin</p>
            </div>
          </div>
          <div>
            <h2 className="font-serif text-3xl font-bold text-[#0B1C2D]">Sign in</h2>
            <p className="text-sm text-gray-500 mt-1">Team members only.</p>
          </div>
          <label className="block">
            <span className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">Email</span>
            <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
          </label>
          <label className="block">
            <span className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">Password</span>
            <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
          </label>
          <ErrorNote error={error} />
          <button type="submit" disabled={busy} className={`${btn.primary} w-full py-3`}>
            <Lock className="w-4 h-4" /> {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
