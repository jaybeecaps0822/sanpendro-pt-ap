import { FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Moon, Sun } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { usePreferences } from '../lib/preferences';
import { api, setPanelRole } from '../lib/api';
import { Brand } from '../components/Brand';
import mascot from '../assets/mascot.png';
import spcLogo from '../assets/logo-spc.png';
import ptLogo from '../assets/logo-pt.png';
import { useToast } from '../components/Toast';

export function Welcome() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = usePreferences();
  const selectRole = (role: 'STUDENT' | 'CLINICAL_INSTRUCTOR') => {
    setPanelRole(role);
    navigate(role === 'STUDENT' ? '/student' : '/instructor');
  };
  const openDualWindows = () => {
    window.open('/student', 'apex-student-window', 'width=1200,height=850,left=20,top=40');
    window.open('/instructor', 'apex-instructor-window', 'width=1200,height=850,left=660,top=40');
  };

  return (
    <div className="apex-mesh-bg relative min-h-screen text-[var(--text-primary)] md:grid md:place-items-center md:p-8">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        className="apex-glass fixed right-5 top-5 z-30 rounded-full p-2.5 shadow-sm transition hover:scale-105"
      >
        {theme === 'dark' ? <Sun size={18} className="text-amber-300" /> : <Moon size={18} className="text-apex-navy" />}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto flex min-h-screen w-full max-w-[1400px] flex-col overflow-hidden bg-apex-navy text-white md:min-h-[min(800px,90vh)] md:flex-row md:rounded-[2.5rem] md:shadow-2xl"
      >
        <section className="relative flex min-h-[56vh] flex-1 flex-col items-center justify-center overflow-hidden bg-white px-6 pb-12 pt-8 text-center text-apex-navy dark:bg-[#081e34] dark:text-slate-100 md:min-h-0 md:rounded-r-[48%_30%] md:px-12">
          <img
            src={spcLogo}
            alt="San Pedro College"
            className="absolute left-6 top-6 h-10 w-10 object-contain md:left-12 md:top-10 md:h-12 md:w-12"
          />
          <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-b from-transparent via-apex-teal/40 to-apex-navy md:hidden" />
          <div className="relative z-10">
            <div className="font-display text-6xl font-bold tracking-tight sm:text-7xl">
              apex<span className="text-apex-teal">!</span>
            </div>
            <p className="mx-auto mt-4 max-w-sm font-display text-xl font-semibold leading-snug sm:text-2xl">
              Assess. Document. Progress!
            </p>
            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-slate-500 dark:text-slate-400">
              Standardized Physical Therapy Examination &amp; Documentation
            </p>
          </div>
          <motion.img
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            src={mascot}
            alt="APEX wheelchair mascot"
            className="relative z-10 mt-7 h-48 w-48 object-contain drop-shadow-2xl sm:h-56 sm:w-56 md:mt-10 md:h-64 md:w-64"
          />
          <div className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full bg-apex-teal/15 blur-3xl" />
        </section>

        <section className="relative flex flex-1 flex-col items-center justify-center bg-apex-navy px-7 py-10 md:px-12">
          <div
            className="pointer-events-none absolute inset-0 opacity-[.07]"
            style={{
              backgroundImage: 'radial-gradient(circle at 20% 30%, #4b95a9 0 1px, transparent 2px)',
              backgroundSize: '24px 24px',
            }}
          />
          <div className="relative w-full max-w-md text-center">
            <div className="mb-8 font-display text-2xl font-semibold md:text-3xl">Let’s get started!</div>
            <div className="space-y-4">
              <button
                onClick={() => selectRole('STUDENT')}
                className="group flex w-full items-center justify-between rounded-full bg-white px-7 py-4 text-left font-display text-lg font-semibold text-apex-navy shadow-lg transition hover:-translate-y-0.5 hover:bg-slate-50"
              >
                <span>Student</span>
                <ArrowRight size={20} className="transition group-hover:translate-x-1" />
              </button>
              <button
                onClick={() => selectRole('CLINICAL_INSTRUCTOR')}
                className="group flex w-full items-center justify-between rounded-full border border-white/75 bg-white/5 px-7 py-4 text-left font-display text-lg font-semibold text-white backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/15"
              >
                <span>Clinical Instructor</span>
                <ArrowRight size={20} className="transition group-hover:translate-x-1" />
              </button>
            </div>
            <p className="mt-8 text-[10px] font-semibold text-white/55">
              San Pedro College · Physical Therapy Department
            </p>
            <div className="mt-4">
              <button
                type="button"
                onClick={openDualWindows}
                className="inline-flex items-center gap-2 rounded-full border border-apex-teal/45 bg-apex-teal/15 px-4 py-2 text-[11px] font-bold text-apex-teal transition hover:bg-apex-teal/25"
              >
                Open Dual Testing Windows (Student + Instructor)
              </button>
            </div>
            <div className="mt-6 border-t border-white/15 pt-5 text-xs text-white/70">
              Already have an account?{' '}
              <button
                onClick={() => navigate('/login')}
                className="font-bold text-white underline decoration-apex-teal underline-offset-4"
              >
                Sign in
              </button>
            </div>
          </div>
        </section>
      </motion.div>
    </div>
  );
}

export function Login() {
  const { signIn } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const from = (location.state as any)?.from?.pathname ?? '/dashboard';
  const roleParam = new URLSearchParams(location.search).get('role');
  useEffect(() => {
    if (roleParam === 'STUDENT' || roleParam === 'CLINICAL_INSTRUCTOR') {
      setPanelRole(roleParam);
    }
  }, [roleParam]);
  const roleLabel =
    roleParam === 'CLINICAL_INSTRUCTOR'
      ? 'Clinical Instructor'
      : roleParam === 'STUDENT'
        ? 'Student'
        : '';

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signIn(email, password, remember);
      nav(from, { replace: true });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame
      title={roleLabel ? `${roleLabel} sign in` : 'Welcome back'}
      subtitle="Sign in to your APEX workspace."
      mode="login"
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Institutional email">
          <input
            className="apex-input"
            type="email"
            required
            autoComplete="username"
            placeholder="name@sanpedro.edu.ph"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Password">
          <div className="relative">
            <input
              className="apex-input pr-12"
              type={show ? 'text' : 'password'}
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              aria-label={show ? 'Hide password' : 'Show password'}
              onClick={() => setShow(!show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-apex-teal"
            >
              {show ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </Field>
        <div className="flex items-center justify-between text-xs">
          <label className="flex cursor-pointer items-center gap-2 text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="accent-apex-teal"
            />
            Remember me
          </label>
          <Link to="/forgot-password" className="font-bold text-apex-teal hover:underline">
            Forgot password?
          </Link>
        </div>
        {error && <ErrorBox>{error}</ErrorBox>}
        <button disabled={busy} className="apex-btn-primary w-full py-3 text-sm disabled:opacity-60">
          {busy ? 'Signing in…' : 'Sign in'}
          {!busy && <ArrowRight size={16} />}
        </button>
        <p className="pt-1 text-center text-xs text-slate-500 dark:text-slate-400">
          New to APEX?{' '}
          <Link to="/register" className="font-bold text-apex-teal hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthFrame>
  );
}

export function Register() {
  const nav = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    studentFacultyId: '',
    role: 'STUDENT',
    cohort: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const put = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/auth/register', { method: 'POST', body: JSON.stringify(form) });
      toast('Account created. Check your inbox for verification.');
      nav('/login', { replace: true });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame
      title="Create your account"
      subtitle="Use your San Pedro College institutional details."
      mode="register"
    >
      <form onSubmit={submit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name">
            <input className="apex-input" required value={form.firstName} onChange={(e) => put('firstName', e.target.value)} />
          </Field>
          <Field label="Middle name">
            <input className="apex-input" value={form.middleName} onChange={(e) => put('middleName', e.target.value)} />
          </Field>
          <Field label="Last name">
            <input className="apex-input" required value={form.lastName} onChange={(e) => put('lastName', e.target.value)} />
          </Field>
          <Field label="Student / Faculty ID">
            <input className="apex-input" required value={form.studentFacultyId} onChange={(e) => put('studentFacultyId', e.target.value)} />
          </Field>
        </div>
        <Field label="Institutional email">
          <input className="apex-input" type="email" required placeholder="name@sanpedro.edu.ph" value={form.email} onChange={(e) => put('email', e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="I am a">
            <select className="apex-input" value={form.role} onChange={(e) => put('role', e.target.value)}>
              <option value="STUDENT">Student</option>
              <option value="CLINICAL_INSTRUCTOR">Clinical Instructor</option>
            </select>
          </Field>
          <Field label="Cohort / section">
            <input className="apex-input" placeholder="e.g. PT-4A" value={form.cohort} onChange={(e) => put('cohort', e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Password">
            <input className="apex-input" required type={showPassword ? 'text' : 'password'} minLength={8} value={form.password} onChange={(e) => put('password', e.target.value)} />
          </Field>
          <Field label="Confirm password">
            <input className="apex-input" required type={showPassword ? 'text' : 'password'} value={form.confirmPassword} onChange={(e) => put('confirmPassword', e.target.value)} />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
          <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} className="accent-apex-teal" />
          Show passwords
        </label>
        <p className="text-[10px] text-slate-500 dark:text-slate-400">
          Password needs at least 8 characters, including uppercase, lowercase, and a number. Email verification is required.
        </p>
        {error && <ErrorBox>{error}</ErrorBox>}
        <button disabled={busy} className="apex-btn-primary w-full py-3 text-sm disabled:opacity-60">
          {busy ? 'Creating account…' : 'Create account'}
          {!busy && <ArrowRight size={16} />}
        </button>
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-apex-teal">
            Sign in
          </Link>
        </p>
      </form>
    </AuthFrame>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
      setDone(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame title="Forgot password?" subtitle="We’ll send a secure reset link to your institutional email." mode="login">
      {done ? (
        <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
          If an account exists for that email, a reset link has been sent. Check your inbox.
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field label="Institutional email">
            <input type="email" required className="apex-input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          {error && <ErrorBox>{error}</ErrorBox>}
          <button disabled={busy} className="apex-btn-primary w-full py-3">
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}
      <Link to="/login" className="mt-5 flex items-center justify-center gap-2 text-xs font-bold text-apex-teal">
        <ArrowLeft size={15} />
        Back to sign in
      </Link>
    </AuthFrame>
  );
}

export function ResetPassword() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token') ?? '';
  const nav = useNavigate();
  const toast = useToast();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) });
      toast('Password reset. Please sign in.');
      nav('/login', { replace: true });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame title="Set a new password" subtitle="Choose a strong password for your APEX account." mode="login">
      <form onSubmit={submit} className="space-y-4">
        <Field label="New password">
          <input className="apex-input" type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        {error && <ErrorBox>{error}</ErrorBox>}
        <button disabled={!token || busy} className="apex-btn-primary w-full py-3 disabled:opacity-50">
          {busy ? 'Saving…' : 'Reset password'}
        </button>
      </form>
    </AuthFrame>
  );
}

export function VerifyEmail() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token') ?? '';
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [msg, setMsg] = useState('Verifying your email…');

  useEffect(() => {
    if (token) {
      api('/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) })
        .then(() => {
          setState('ok');
          setMsg('Email verified. You can now sign in.');
        })
        .catch((e: any) => {
          setState('error');
          setMsg(e.message);
        });
    } else {
      setState('error');
      setMsg('Verification token is missing.');
    }
  }, [token]);

  return (
    <AuthFrame title="Email verification" subtitle="Confirm your institutional email address." mode="login">
      <div
        className={`rounded-2xl p-4 text-sm ${
          state === 'error'
            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-200'
            : state === 'ok'
              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
              : 'bg-apex-wash text-apex-blue dark:bg-slate-800 dark:text-slate-200'
        }`}
      >
        {msg}
      </div>
      <Link to="/login" className="apex-btn-primary mt-5 w-full py-3">
        Continue to sign in
      </Link>
    </AuthFrame>
  );
}

function AuthFrame({
  children,
  title,
  subtitle,
  mode,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  mode: 'login' | 'register';
}) {
  const { theme, toggleTheme } = usePreferences();

  return (
    <div className="apex-mesh-bg min-h-screen px-4 py-5 sm:grid sm:place-items-center sm:p-8">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        className="apex-glass fixed right-5 top-5 z-30 rounded-full p-2.5 shadow-sm transition hover:scale-105"
      >
        {theme === 'dark' ? <Sun size={18} className="text-amber-300" /> : <Moon size={18} className="text-apex-navy" />}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={`apex-clay mx-auto grid w-full max-w-4xl overflow-hidden md:grid-cols-[.85fr_1.15fr] ${
          mode === 'register' ? 'max-w-5xl' : ''
        }`}
      >
        <div className="relative hidden min-h-[590px] flex-col justify-between overflow-hidden bg-apex-navy p-8 text-white md:flex">
          <div className="absolute -right-24 -top-16 h-64 w-64 rounded-full bg-apex-teal/25 blur-3xl" />
          <Brand light />
          <div className="relative">
            <img src={mascot} alt="APEX mascot" className="mx-auto h-56 w-56 object-contain drop-shadow-xl" />
            <div className="mt-4 font-display text-3xl font-semibold leading-tight">
              Better notes.
              <br />
              <span className="text-apex-teal">Better care.</span>
            </div>
            <p className="mt-3 max-w-xs text-xs leading-6 text-white/70">
              A shared workspace for structured PT evaluation, documentation, and clinical learning.
            </p>
          </div>
          <div className="flex items-center gap-2 opacity-75">
            <img src={spcLogo} className="h-8 w-8 object-contain" alt="SPC" />
            <img src={ptLogo} className="h-8 w-8 object-contain" alt="PT" />
            <span className="text-[9px] font-bold uppercase tracking-widest">San Pedro College · PT</span>
          </div>
        </div>
        <div className="p-6 sm:p-9 md:p-10">
          <div className="mb-7 md:hidden">
            <Brand compact />
          </div>
          <div className="mb-6">
            <h1 className="font-display text-3xl font-semibold text-[var(--text-primary)]">{title}</h1>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">{subtitle}</p>
          </div>
          {children}
          <div className="mt-7 border-t border-slate-100 pt-4 text-center text-[9px] text-slate-400 dark:border-slate-800">
            APEX · San Pedro College Physical Therapy Department
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="apex-label">{label}</span>
      {children}
    </label>
  );
}

function ErrorBox({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-200">
      {children}
    </div>
  );
}
