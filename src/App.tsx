// src/App.tsx
import React, { useEffect, useState, type ReactNode } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/AdminDashboard";
import UserManagement from "./pages/UserManagement";
import TeamManagement from "./pages/TeamManagement";
import MasterDescription from "./pages/MasterDescription";
import FinalReport from "./pages/FinalReport"; 
import TataFinalReport from "./pages/TataFinalReport"; 
import ReportSelector from "./pages/ReportSelector"; // Selection page
import LoginPage from "./pages/LoginPage";
import authManager from "./services/authSession";

// Create a custom theme
const theme = createTheme({
  palette: {
    primary: { main: '#004F98' },
    secondary: { main: '#10B981' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});

interface RoleRouteProps {
  allowedRoles: string[];
  children: ReactNode;
}

const RoleRoute: React.FC<RoleRouteProps> = ({ allowedRoles, children }) => {
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRole = async () => {
      const user = await authManager.getCurrentUser();
      setRole(user?.role || null);
      setLoading(false);
    };

    loadRole();
  }, []);

  if (loading) return null;

  return role && allowedRoles.includes(role) ? <>{children}</> : <Navigate to="/login" replace />;
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<RoleRoute allowedRoles={["admin", "team_leader"]}><AdminDashboard /></RoleRoute>} />
            <Route path="users" element={<RoleRoute allowedRoles={["admin"]}><UserManagement /></RoleRoute>} />
            <Route path="teams" element={<RoleRoute allowedRoles={["admin", "team_leader"]}><TeamManagement /></RoleRoute>} />
            <Route path="teams/:teamId" element={<RoleRoute allowedRoles={["admin", "team_leader"]}><TeamManagement /></RoleRoute>} />
            <Route path="master-desc" element={<RoleRoute allowedRoles={["admin"]}><MasterDescription /></RoleRoute>} />
            <Route path="reports" element={<RoleRoute allowedRoles={["admin", "team_leader"]}><ReportSelector /></RoleRoute>} /> {/* New selection page */}
            <Route path="reports/tvs" element={<RoleRoute allowedRoles={["admin", "team_leader"]}><FinalReport /></RoleRoute>} /> {/* TVS report */}
            <Route path="reports/tata" element={<RoleRoute allowedRoles={["admin", "team_leader"]}><TataFinalReport /></RoleRoute>} /> {/* TATA report */}
          </Route>
          <Route path="/" element={<Navigate to="/admin" />} />
          <Route path="*" element={<Navigate to="/admin" />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
