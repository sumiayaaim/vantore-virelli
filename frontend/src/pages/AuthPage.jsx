import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { FieldError } from '../components/Ui';
import { useAuth } from '../context/AuthContext';
import { firstError } from '../utils';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', password_confirmation: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/account'} replace />;
  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setErrors({}); setMessage('');
    try {
      const nextUser = mode === 'login' ? await login(form) : await register(form);
      const requested = location.state?.from?.pathname;
      navigate(requested || (nextUser.role === 'admin' ? '/admin' : '/account'), { replace: true });
    } catch (error) {
      setErrors(error.errors || {}); setMessage(firstError(error));
    } finally { setBusy(false); }
  };

  return (
    <section className="auth-page">
      <div className="auth-visual"><img src="https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=1400&q=90" alt="Vantore Virelli fragrance editorial" /><div><span>Private access</span><h2>Your collection,<br />considered personally.</h2></div></div>
      <div className="auth-panel"><div className="auth-box">
        <img className="auth-logo" src="/brand/vantore-virelli-logo-dark.png" alt="Vantore Virelli" />
        <div className="auth-tabs"><button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setMessage(''); }}>Sign in</button><button className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setMessage(''); }}>Create account</button></div>
        <h1>{mode === 'login' ? 'Welcome back' : 'Join the house'}</h1><p>{mode === 'login' ? 'Access your orders, saved details and private selections.' : 'Create an account for a more considered shopping experience.'}</p>
        {message && <div className="form-alert">{message}</div>}
        <form onSubmit={submit} className="vv-form">
          {mode === 'register' && <div className="form-field"><label htmlFor="name">Full name</label><input id="name" name="name" value={form.name} onChange={change} required /><FieldError errors={errors} name="name" /></div>}
          <div className="form-field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" value={form.email} onChange={change} required /><FieldError errors={errors} name="email" /></div>
          {mode === 'register' && <div className="form-field"><label htmlFor="phone">Phone <span>optional</span></label><input id="phone" name="phone" value={form.phone} onChange={change} /><FieldError errors={errors} name="phone" /></div>}
          <div className="form-field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" value={form.password} onChange={change} required /><FieldError errors={errors} name="password" /></div>
          {mode === 'register' && <div className="form-field"><label htmlFor="password_confirmation">Confirm password</label><input id="password_confirmation" name="password_confirmation" type="password" value={form.password_confirmation} onChange={change} required /></div>}
          <button className="vv-button vv-button-dark form-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>
        {import.meta.env.DEV && mode === 'login' && <div className="demo-credentials"><b>Local demo accounts</b><button onClick={() => setForm((value) => ({ ...value, email: 'customer@vantorevirelli.test', password: 'Customer@VV2026!' }))}>Customer demo</button><button onClick={() => setForm((value) => ({ ...value, email: 'admin@vantorevirelli.test', password: 'Admin@VV2026!' }))}>Admin demo</button></div>}
      </div></div>
    </section>
  );
}
