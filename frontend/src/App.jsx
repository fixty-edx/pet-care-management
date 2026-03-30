import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLogin from './pages/AdminLogin';
import UserDashboard from './pages/user/Dashboard';
import MyPets from './pages/user/MyPets';
import PetDetails from './pages/user/PetDetails';
import Appointments from './pages/user/Appointments';
import HealthRecords from './pages/user/HealthRecords';
import Vaccinations from './pages/user/Vaccinations';
import DietPlans from './pages/user/DietPlans';
import AIChatbot from './pages/user/AIChatbot';
import FindClinics from './pages/user/FindClinics';
import ClinicDashboard from './pages/clinic/Dashboard';
import ClinicAppointments from './pages/clinic/Appointments';
import ClinicProfile from './pages/clinic/Profile';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminClinics from './pages/admin/Clinics';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary-600"></div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/" replace />;
    }

    return children;
};

function App() {
    const { user } = useAuth();

    return (
        <div className="min-h-screen">
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={user ? <Navigate to={`/${user.role.toLowerCase()}/dashboard`} /> : <LandingPage />} />
                <Route path="/login" element={user ? <Navigate to={`/${user.role.toLowerCase()}/dashboard`} /> : <Login />} />
                <Route path="/register" element={user ? <Navigate to={`/${user.role.toLowerCase()}/dashboard`} /> : <Register />} />
                <Route path="/admin/login" element={user?.role === 'ADMIN' ? <Navigate to="/admin/dashboard" /> : <AdminLogin />} />

                {/* User Routes */}
                <Route path="/user/dashboard" element={<ProtectedRoute allowedRoles={['USER']}><UserDashboard /></ProtectedRoute>} />
                <Route path="/user/pets" element={<ProtectedRoute allowedRoles={['USER']}><MyPets /></ProtectedRoute>} />
                <Route path="/user/pets/:id" element={<ProtectedRoute allowedRoles={['USER']}><PetDetails /></ProtectedRoute>} />
                <Route path="/user/appointments" element={<ProtectedRoute allowedRoles={['USER']}><Appointments /></ProtectedRoute>} />
                <Route path="/user/health-records" element={<ProtectedRoute allowedRoles={['USER']}><HealthRecords /></ProtectedRoute>} />
                <Route path="/user/vaccinations" element={<ProtectedRoute allowedRoles={['USER']}><Vaccinations /></ProtectedRoute>} />
                <Route path="/user/diet-plans" element={<ProtectedRoute allowedRoles={['USER']}><DietPlans /></ProtectedRoute>} />
                <Route path="/user/ai-assistant" element={<ProtectedRoute allowedRoles={['USER']}><AIChatbot /></ProtectedRoute>} />
                <Route path="/user/find-clinics" element={<ProtectedRoute allowedRoles={['USER']}><FindClinics /></ProtectedRoute>} />

                {/* Clinic Routes */}
                <Route path="/clinic/dashboard" element={<ProtectedRoute allowedRoles={['CLINIC']}><ClinicDashboard /></ProtectedRoute>} />
                <Route path="/clinic/appointments" element={<ProtectedRoute allowedRoles={['CLINIC']}><ClinicAppointments /></ProtectedRoute>} />
                <Route path="/clinic/profile" element={<ProtectedRoute allowedRoles={['CLINIC']}><ClinicProfile /></ProtectedRoute>} />

                {/* Admin Routes */}
                <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
                <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminUsers /></ProtectedRoute>} />
                <Route path="/admin/clinics" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminClinics /></ProtectedRoute>} />

                {/* 404 */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </div>
    );
}

export default App;
