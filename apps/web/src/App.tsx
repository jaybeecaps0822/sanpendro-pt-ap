import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppShell } from './components/AppShell';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastProvider } from './components/Toast';
import { useAuth } from './lib/auth';
import { usePreferences } from './lib/preferences';
import { Welcome, Login, Register, ForgotPassword, ResetPassword, VerifyEmail } from './pages/Auth';

const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const Patients = lazy(() => import('./pages/Patients').then((m) => ({ default: m.Patients })));
const NewPatient = lazy(() => import('./pages/Patients').then((m) => ({ default: m.NewPatient })));
const PatientDetailPage = lazy(() =>
  import('./pages/Patients').then((m) => ({ default: m.PatientDetailPage })),
);
const Tasks = lazy(() => import('./pages/Tasks').then((m) => ({ default: m.Tasks })));
const Notifications = lazy(() =>
  import('./pages/Notifications').then((m) => ({ default: m.Notifications })),
);
const Students = lazy(() => import('./pages/Students').then((m) => ({ default: m.Students })));
const ReviewQueue = lazy(() =>
  import('./pages/ReviewQueue').then((m) => ({ default: m.ReviewQueue })),
);
const Calendar = lazy(() => import('./pages/Calendar').then((m) => ({ default: m.Calendar })));

function PageLoader() {
  return (
    <div className="grid min-h-[45vh] place-items-center">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-apex-teal border-t-transparent" />
    </div>
  );
}

function HomeGate() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="apex-mesh-bg grid min-h-screen place-items-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-apex-teal border-t-transparent" />
      </div>
    );
  }
  return user ? <Navigate to="/dashboard" replace /> : <Welcome />;
}

export default function App() {
  const { reducedMotion } = usePreferences();

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <ToastProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomeGate />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/patients" element={<Patients />} />
                <Route path="/patients/new" element={<NewPatient />} />
                <Route path="/patients/:id" element={<PatientDetailPage />} />
                <Route path="/tasks" element={<Tasks />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route path="/students" element={<Students />} />
                <Route path="/reviews" element={<ReviewQueue />} />
                <Route path="/calendar" element={<Calendar />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ToastProvider>
    </MotionConfig>
  );
}
