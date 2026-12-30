import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';

export default function AuthPage({ initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup' | 'owner-signup' | 'forgot'
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', remember: false });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setMessage('');
  }, [initialMode]);

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectAfterAuth = (role) => {
    const from = location.state?.from;
    if (from) return navigate(from, { replace: true });
    if (role === 'admin') return navigate('/admin');
    if (role === 'owner') return navigate('/owner');
    return navigate('/venues');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (mode === 'forgot') {
      if (!form.email) return setError('Please enter your registered email address.');
      setMessage('Password reset instructions have been sent to ' + form.email);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const user = await login(form.email, form.password);
        redirectAfterAuth(user.role);
      } else {
        const role = mode === 'owner-signup' ? 'owner' : 'user';
        const user = await register({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          role
        });
        redirectAfterAuth(user.role);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const quickDemoLogin = async (email) => {
    setError('');
    setLoading(true);
    try {
      const user = await login(email, 'demo123');
      redirectAfterAuth(user.role);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left branding panel */}
      <div className="hidden lg:flex flex-col items-center justify-center bg-[#0b3929] text-white p-12 relative">
        <Link
          to="/"
          className="absolute top-8 left-8 inline-flex items-center gap-2 text-sm text-emerald-200 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
        <img
          src="/images/voltrix-logo-photoroom.png"
          alt="VolTrix Logo"
          className="w-48 h-auto mb-6 drop-shadow-xl"
        />
        <h1 className="text-4xl font-extrabold tracking-tight">Voltrix Turf Booking</h1>
        <p className="text-emerald-200/80 mt-3 text-center max-w-sm">
          Book top-rated sports venues across Kerala or manage your turf business with ease.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-12">
        <div className="max-w-md w-full mx-auto">
          <Link to="/" className="lg:hidden inline-flex items-center gap-2 text-sm text-emerald-700 mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>

          {/* Mode switcher */}
          {mode !== 'forgot' && (
            <div className="flex bg-gray-100 rounded-xl p-1 mb-6 text-sm font-semibold">
              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); }}
                className={`flex-1 py-2 rounded-lg transition cursor-pointer ${
                  mode === 'login' ? 'bg-white text-emerald-800 shadow-xs' : 'text-gray-500'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setMode('signup'); setError(''); }}
                className={`flex-1 py-2 rounded-lg transition cursor-pointer ${
                  mode === 'signup' ? 'bg-white text-emerald-800 shadow-xs' : 'text-gray-500'
                }`}
              >
                Player Sign Up
              </button>
              <button
                type="button"
                onClick={() => { setMode('owner-signup'); setError(''); }}
                className={`flex-1 py-2 rounded-lg transition cursor-pointer ${
                  mode === 'owner-signup' ? 'bg-white text-emerald-800 shadow-xs' : 'text-gray-500'
                }`}
              >
                Owner Sign Up
              </button>
            </div>
          )}

          <h2 className="text-3xl font-bold text-gray-900">
            {mode === 'login' && 'Welcome Back'}
            {mode === 'signup' && 'Create Player Account'}
            {mode === 'owner-signup' && 'Register as Turf Owner'}
            {mode === 'forgot' && 'Reset Password'}
          </h2>
          <p className="text-gray-500 text-sm mt-1 mb-6">
            {mode === 'login' && 'Kindly enter your details to proceed.'}
            {mode === 'signup' && 'Join VolTrix to book your favorite turfs instantly.'}
            {mode === 'owner-signup' && 'Create an owner account to list and manage your turfs.'}
            {mode === 'forgot' && 'Enter your email and we will send you a reset link.'}
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {(mode === 'signup' || mode === 'owner-signup') && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g., 9876543210"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                required
                placeholder="Enter your email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            {mode !== 'forgot' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full px-4 py-2.5 pr-11 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-gray-600">
                  <input
                    type="checkbox"
                    checked={form.remember}
                    onChange={(e) => setForm({ ...form, remember: e.target.checked })}
                    className="rounded border-gray-300"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => { setMode('forgot'); setError(''); setMessage(''); }}
                  className="text-emerald-700 font-medium hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#0b3929] text-white font-semibold hover:bg-[#105529] transition disabled:opacity-60 cursor-pointer"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : mode === 'forgot'
                ? 'Send Reset Link'
                : 'Create Account'}
            </button>

            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); setMessage(''); }}
                className="w-full py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 cursor-pointer"
              >
                Back to Sign In
              </button>
            )}
          </form>

          {/* Quick Demo Access */}
          {mode === 'login' && (
            <div className="mt-8 pt-6 border-t border-gray-200">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 text-center mb-3">
                Quick Demo Login
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => quickDemoLogin('user@voltrix.com')}
                  className="py-2 px-3 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-800 cursor-pointer"
                >
                  Player
                </button>
                <button
                  type="button"
                  onClick={() => quickDemoLogin('owner@voltrix.com')}
                  className="py-2 px-3 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-800 cursor-pointer"
                >
                  Turf Owner
                </button>
                <button
                  type="button"
                  onClick={() => quickDemoLogin('admin@voltrix.com')}
                  className="py-2 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-xs font-semibold text-indigo-800 cursor-pointer"
                >
                  Admin
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
