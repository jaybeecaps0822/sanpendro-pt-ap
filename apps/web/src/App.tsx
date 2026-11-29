import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastProvider } from './components/Toast';
import { useAuth } from './lib/auth';
import { Welcome, Login, Register, ForgotPassword, ResetPassword, VerifyEmail } from './pages/Auth';
import { Dashboard } from './pages/Dashboard';
import { Patients, NewPatient, PatientDetailPage } from './pages/Patients';
import { Tasks } from './pages/Tasks';
import { Notifications } from './pages/Notifications';
import { Students } from './pages/Students';
import { ReviewQueue } from './pages/ReviewQueue';
import { Calendar } from './pages/Calendar';

function HomeGate(){const {user,loading}=useAuth();if(loading)return <div className="grid min-h-screen place-items-center bg-apex-wash"><div className="h-10 w-10 animate-spin rounded-full border-4 border-apex-teal border-t-transparent"/></div>;return user?<Navigate to="/dashboard" replace/>:<Welcome/>;}
export default function App(){return <ToastProvider><Routes><Route path="/" element={<HomeGate/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/forgot-password" element={<ForgotPassword/>}/><Route path="/reset-password" element={<ResetPassword/>}/><Route path="/verify-email" element={<VerifyEmail/>}/><Route element={<ProtectedRoute/>}><Route element={<AppShell/>}><Route path="/dashboard" element={<Dashboard/>}/><Route path="/patients" element={<Patients/>}/><Route path="/patients/new" element={<NewPatient/>}/><Route path="/patients/:id" element={<PatientDetailPage/>}/><Route path="/tasks" element={<Tasks/>}/><Route path="/notifications" element={<Notifications/>}/><Route path="/students" element={<Students/>}/><Route path="/reviews" element={<ReviewQueue/>}/><Route path="/calendar" element={<Calendar/>}/></Route></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes></ToastProvider>}
