import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { authApi } from '../services/api';

function Shell({ title, children }: any) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card w-full max-w-md">
        <h1 className="text-2xl font-bold">Habit &amp; Study Tracker</h1>
        <h2 className="text-lg mt-1 mb-4">{title}</h2>
        {children}
      </motion.div>
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth(); const navigate = useNavigate();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [err, setErr] = useState('');
  return <Shell title="Welcome back">
    <form onSubmit={async (e) => { e.preventDefault(); try { await login(email, password); navigate('/'); } catch (e: any) { setErr(e.response?.data?.message || 'Login failed'); } }} className="space-y-3">
      <div><label className="label">Email</label><input className="input" type="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
      <div><label className="label">Password</label><input className="input" type="password" required value={password} onChange={e => setPassword(e.target.value)} /></div>
      {err && <p className="text-red-400 text-sm">{err}</p>}
      <button className="btn btn-primary w-full justify-center">Login</button>
    </form>
    <p className="text-sm text-slate-400 mt-3">No account? <Link className="text-[var(--accent)]" to="/register">Register</Link> · <Link className="text-[var(--accent)]" to="/forgot-password">Forgot password?</Link></p>
  </Shell>;
}

export function RegisterPage() {
  const { register } = useAuth(); const navigate = useNavigate();
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [err, setErr] = useState('');
  return <Shell title="Create your account">
    <form onSubmit={async (e) => { e.preventDefault(); try { await register(name, email, password); navigate('/'); } catch (e: any) { setErr(e.response?.data?.message || 'Registration failed'); } }} className="space-y-3">
      <div><label className="label">Name</label><input className="input" required value={name} onChange={e => setName(e.target.value)} /></div>
      <div><label className="label">Email</label><input className="input" type="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
      <div><label className="label">Password (min 8 characters)</label><input className="input" type="password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} /></div>
      {err && <p className="text-red-400 text-sm">{err}</p>}
      <button className="btn btn-primary w-full justify-center">Register</button>
    </form>
    <p className="text-sm text-slate-400 mt-3">Already have an account? <Link className="text-[var(--accent)]" to="/login">Login</Link></p>
  </Shell>;
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState(''); const [done, setDone] = useState(false);
  return <Shell title="Reset your password">
    {done ? <p className="text-sm">If that email exists, a reset link has been sent. Check your inbox.</p> : (
      <form onSubmit={async (e) => { e.preventDefault(); await authApi.forgotPassword(email); setDone(true); }} className="space-y-3">
        <div><label className="label">Email</label><input className="input" type="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
        <button className="btn btn-primary w-full justify-center">Send reset link</button>
      </form>)}
    <p className="text-sm text-slate-400 mt-3"><Link className="text-[var(--accent)]" to="/login">Back to login</Link></p>
  </Shell>;
}

export function ResetPasswordPage() {
  const { token } = useParams(); const navigate = useNavigate();
  const [password, setPassword] = useState(''); const [err, setErr] = useState('');
  return <Shell title="Choose a new password">
    <form onSubmit={async (e) => { e.preventDefault(); try { const { data } = await authApi.resetPassword(token!, password); localStorage.setItem('token', data.token); navigate('/'); } catch (e: any) { setErr(e.response?.data?.message || 'Reset failed'); } }} className="space-y-3">
      <div><label className="label">New password</label><input className="input" type="password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} /></div>
      {err && <p className="text-red-400 text-sm">{err}</p>}
      <button className="btn btn-primary w-full justify-center">Reset password</button>
    </form>
  </Shell>;
}
