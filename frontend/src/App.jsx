import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BranchProvider } from './context/BranchContext';
import { TariffsProvider } from './context/TariffsContext';
import { SmenaProvider } from './context/SmenaContext';

import KigoShell from './kigo/components/Shell';
import Login from './kigo/pages/Login';

/* Super Admin (platformAdmin) — KiGo network management */
import SuperDashboard from './kigo/pages/super/Dashboard';
import Regions from './kigo/pages/super/Regions';
import Districts from './kigo/pages/super/Districts';
import Clubs from './kigo/pages/super/Clubs';
import Tariffs from './kigo/pages/super/Tariffs';
import Dealers from './kigo/pages/super/Dealers';
import Finance from './kigo/pages/super/Finance';
import DealerReport from './kigo/pages/super/DealerReport';
import Admins from './kigo/pages/super/Admins';
import Notifs from './kigo/pages/super/Notifs';
import Audit from './kigo/pages/super/Audit';
import SettingsPage from './kigo/pages/super/Settings';

/* Club Admin (superadmin role) — full club */
import AdminDashboard from './kigo/pages/admin/Dashboard';
import {
  AdminKassa, AdminMijozlar, AdminOmbor, AdminTariflar, AdminXodimlar,
  AdminFiliallar, AdminHisobotlar, AdminSozlamalar, AdminProfil,
} from './kigo/pages/admin/wrappers';

/* Manager (admin role) — front-of-house */
import ManagerDashboard from './kigo/pages/manager/Dashboard';
import {
  ManagerKassa, ManagerMijozlar, ManagerTariflar, ManagerProfil,
  ManagerVisits, ManagerScan,
} from './kigo/pages/manager/wrappers';

/* User (cashier role) — basic operator */
import UserDashboard from './kigo/pages/user/Dashboard';
import { UserKassa, UserProfil, UserVisits } from './kigo/pages/user/wrappers';

const HOME_BY_ROLE = {
  platformAdmin: '/k',
  superadmin:    '/a',
  admin:         '/m',
  cashier:       '/u',
  user:          '/u',
};

function Loading() {
  return (
    <div style={{ height: '100vh', display: 'grid', placeItems: 'center', background: 'var(--bg)' }}>
      <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--accent)', letterSpacing: '-0.02em' }}>KiGo</div>
    </div>
  );
}

function RoleGate({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={HOME_BY_ROLE[user.role] || '/login'} replace />;
  return children;
}

function AppRoutes() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Super Admin: /k */}
      <Route path="/k" element={<RoleGate roles={['platformAdmin']}><KigoShell /></RoleGate>}>
        <Route index             element={<SuperDashboard />} />
        <Route path="regions"    element={<Regions />} />
        <Route path="districts"  element={<Districts />} />
        <Route path="clubs"      element={<Clubs />} />
        <Route path="tariffs"    element={<Tariffs />} />
        <Route path="dealers"    element={<Dealers />} />
        <Route path="dealer-report" element={<DealerReport />} />
        <Route path="finance"    element={<Finance />} />
        <Route path="admins"     element={<Admins />} />
        <Route path="notifs"     element={<Notifs />} />
        <Route path="audit"      element={<Audit />} />
        <Route path="settings"   element={<SettingsPage />} />
      </Route>

      {/* Club Admin: /a */}
      <Route path="/a" element={<RoleGate roles={['superadmin']}><KigoShell /></RoleGate>}>
        <Route index           element={<AdminDashboard />} />
        <Route path="kassa"    element={<AdminKassa />} />
        <Route path="mijozlar" element={<AdminMijozlar />} />
        <Route path="ombor"    element={<AdminOmbor />} />
        <Route path="tariflar" element={<AdminTariflar />} />
        <Route path="xodimlar" element={<AdminXodimlar />} />
        <Route path="filiallar" element={<AdminFiliallar />} />
        <Route path="hisobotlar" element={<AdminHisobotlar />} />
        <Route path="sozlamalar" element={<AdminSozlamalar />} />
        <Route path="profil"   element={<AdminProfil />} />
      </Route>

      {/* Manager: /m */}
      <Route path="/m" element={<RoleGate roles={['admin']}><KigoShell /></RoleGate>}>
        <Route index           element={<ManagerDashboard />} />
        <Route path="kassa"    element={<ManagerKassa />} />
        <Route path="mijozlar" element={<ManagerMijozlar />} />
        <Route path="tashriflar" element={<ManagerVisits />} />
        <Route path="scan"     element={<ManagerScan />} />
        <Route path="tariflar" element={<ManagerTariflar />} />
        <Route path="profil"   element={<ManagerProfil />} />
      </Route>

      {/* User / Cashier: /u */}
      <Route path="/u" element={<RoleGate roles={['cashier', 'user']}><KigoShell /></RoleGate>}>
        <Route index           element={<UserDashboard />} />
        <Route path="kassa"    element={<UserKassa />} />
        <Route path="visits"   element={<UserVisits />} />
        <Route path="profile"  element={<UserProfil />} />
      </Route>

      {/* Default redirect */}
      <Route path="*" element={
        user ? <Navigate to={HOME_BY_ROLE[user.role] || '/login'} replace /> : <Navigate to="/login" replace />
      } />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BranchProvider>
        <TariffsProvider>
          <SmenaProvider>
            <BrowserRouter>
              <Toaster
                position="top-right"
                toastOptions={{
                  style: { background: 'var(--card)', color: 'var(--text)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-md)', fontSize: 13 },
                  success: { iconTheme: { primary: 'var(--accent)', secondary: 'white' } },
                }}
              />
              <AppRoutes />
            </BrowserRouter>
          </SmenaProvider>
        </TariffsProvider>
      </BranchProvider>
    </AuthProvider>
  );
}
