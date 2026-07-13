import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, Building2 } from 'lucide-react';
import { getCustomers } from '../data';

export function Login() {
  const navigate = useNavigate();
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);
  const [logoSrc, setLogoSrc] = useState<string>('/logo.png');

  React.useEffect(() => {
    const savedLogo = localStorage.getItem('companyLogo');
    if (savedLogo) {
      setLogoSrc(savedLogo);
      setImgError(false);
    }

    const handleLogoUpdate = () => {
      const updatedLogo = localStorage.getItem('companyLogo');
      setLogoSrc(updatedLogo || '/logo.png');
      setImgError(false);
    };

    window.addEventListener('logoUpdated', handleLogoUpdate);
    return () => window.removeEventListener('logoUpdated', handleLogoUpdate);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginId === 'admin' && password === '1234') {
      localStorage.removeItem('loggedInCustomerId');
      navigate('/admin');
      return;
    } 
    
    const customers = getCustomers();
    const customer = customers.find(c => c.loginId === loginId && c.password === password && c.status === 'Active');
    
    if (customer) {
      localStorage.setItem('loggedInCustomerId', customer.id);
      navigate('/customer');
    } else {
      setError('Invalid credentials. For Admin, use admin/1234. For Customer, use cust1/password.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl border border-slate-100">
        <div className="mb-8 flex flex-col items-center">
          {!imgError ? (
            <img 
              src={logoSrc} 
              alt="Logo" 
              className="h-24 w-auto max-w-[200px] object-contain shadow-sm mb-4" 
              onError={() => setImgError(true)} 
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/30 mb-4">
              <Building2 className="h-8 w-8" />
            </div>
          )}
          <h1 className="text-2xl font-bold text-slate-900">Balaji Industries</h1>
          <p className="text-sm text-slate-500 mt-1">Portal Login</p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-rose-50 p-4 text-sm text-rose-600 border border-rose-100">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Login ID</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                placeholder="Enter Login ID"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                placeholder="Enter Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
              Remember me
            </label>
            <a href="#" className="text-sm font-medium text-blue-600 hover:text-blue-700">Forgot Password?</a>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-bold text-white transition-all hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Sign In
          </button>
        </form>
        
        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-500 font-medium">Demo Credentials:</p>
          <div className="mt-2 text-xs text-slate-600 flex justify-center gap-4">
            <div><span className="font-semibold text-slate-800">Admin:</span> admin / 1234</div>
            <div><span className="font-semibold text-slate-800">Customer:</span> cust1 / password</div>
          </div>
        </div>
      </div>
    </div>
  );
}
