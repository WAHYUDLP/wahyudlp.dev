import { Navigate, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import WritingDetailPage from './pages/WritingDetailPage';
import LoginPage from './pages/admin/LoginPage';
import ProtectedRoute from './components/admin/ProtectedRoute';
import AdminLayout from './components/admin/AdminLayout';
import DashboardPage from './pages/admin/DashboardPage';
import ProjectsPage from './pages/admin/ProjectsPage';
import ProjectFormPage from './pages/admin/ProjectFormPage';
import SkillsPage from './pages/admin/SkillsPage';
import ExperiencesPage from './pages/admin/ExperiencesPage';
import CertificationsPage from './pages/admin/CertificationsPage';
import WritingsPage from './pages/admin/WritingsPage';
import SettingsPage from './pages/admin/SettingsPage';

export default function App() {
  return (
    <Routes>
      {/* Public Portfolio */}
      <Route path="/" element={<HomePage />} />
      <Route path="/projects/:slug" element={<ProjectDetailPage />} />
      <Route path="/writings/:slug" element={<WritingDetailPage />} />

      {/* Admin Auth */}
      <Route path="/admin/login" element={<LoginPage />} />

      {/* Protected Admin Panel */}
      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/new" element={<ProjectFormPage />} />
          <Route path="projects/:id/edit" element={<ProjectFormPage />} />
          <Route path="skills" element={<SkillsPage />} />
          <Route path="experiences" element={<ExperiencesPage />} />
          <Route path="certifications" element={<CertificationsPage />} />
          <Route path="writings" element={<WritingsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
