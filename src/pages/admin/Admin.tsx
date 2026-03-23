import { useState } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  User, 
  Briefcase, 
  GraduationCap, 
  Code, 
  LogOut, 
  Plus, 
  Settings,
  Key,
  Award,
  MessageSquare,
  BookOpen,
  List,
  Home,
  Shield,
  FileText
} from 'lucide-react';
import AdminProjects from './AdminProjects';
import AdminSkills from './AdminSkills';
import AdminEducation from './AdminEducation';
import AdminProfile from './AdminProfile';
import AdminDashboard from './AdminDashboard';
import ChangePassword from './ChangePassword';
import AdminCertificates from './AdminCertificates';
import AdminTestimonials from './AdminTestimonials';
import AdminMainPage from './AdminMainPage';
import QuickFactsEditor from './QuickFactsEditor';
import TwoFactorSetup from './TwoFactorSetup';
import TwoFactorDiagnostic from './TwoFactorDiagnostic';
import CVUploader from './CVUploader';

export default function Admin() {
  const { signOut, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: <Settings size={20} /> },
    { path: '/admin/main-page', label: 'Main Page', icon: <Home size={20} /> },
    { path: '/admin/profile', label: 'Profile', icon: <User size={20} /> },
    { path: '/admin/cv', label: 'CV', icon: <FileText size={20} /> },
    { path: '/admin/quick-facts', label: 'Quick Facts', icon: <List size={20} /> },
    { path: '/admin/projects', label: 'Projects', icon: <Briefcase size={20} /> },
    { path: '/admin/skills', label: 'Skills', icon: <Code size={20} /> },
    { path: '/admin/education', label: 'Education', icon: <GraduationCap size={20} /> },
    { path: '/admin/certificates', label: 'Certificates', icon: <Award size={20} /> },
    { path: '/admin/testimonials', label: 'Testimonials', icon: <MessageSquare size={20} /> },
    { path: '/admin/two-factor', label: 'Two-Factor Auth', icon: <Shield size={20} /> },
    { path: '/admin/two-factor-diagnostic', label: '2FA Diagnostics', icon: <Shield size={20} /> },
    { path: '/admin/change-password', label: 'Change Password', icon: <Key size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-16 flex">
      {/* Sidebar - Desktop */}
      <div className="hidden md:flex md:flex-col md:w-64 bg-white shadow-lg">
        <div className="p-4 border-b">
          <div className="flex items-center">
            <BookOpen size={24} className="text-accent mr-2" />
            <h2 className="text-xl font-bold text-primary">Admin Panel</h2>
          </div>
          <p className="text-sm text-gray-500">{user?.email}</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
                isActive(item.path)
                  ? 'bg-accent text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span className="mr-3">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        
        <div className="p-4 border-t">
          <button
            onClick={handleSignOut}
            className="flex items-center w-full px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <LogOut size={20} className="mr-3" />
            Sign Out
          </button>
        </div>
      </div>
      
      {/* Mobile Header */}
      <div className="md:hidden fixed top-16 left-0 right-0 bg-white shadow-md z-40 border-b">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center">
            <BookOpen size={20} className="text-accent mr-2" />
            <h2 className="text-lg font-bold text-primary">Admin Panel</h2>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-md text-gray-700 hover:bg-gray-100"
          >
            {isMobileMenuOpen ? <LogOut size={24} /> : <Settings size={24} />}
          </button>
        </div>
        
        {isMobileMenuOpen && (
          <nav className="p-4 space-y-1 border-t">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
                  isActive(item.path)
                    ? 'bg-accent text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="mr-3">{item.icon}</span>
                {item.label}
              </Link>
            ))}
            
            <button
              onClick={handleSignOut}
              className="flex items-center w-full px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogOut size={20} className="mr-3" />
              Sign Out
            </button>
          </nav>
        )}
      </div>
      
      {/* Main Content */}
      <div className="flex-1 md:ml-64 p-6 md:p-8 mt-16 md:mt-0">
        <Routes>
          <Route path="/" element={<AdminDashboard />} />
          <Route path="/main-page" element={<AdminMainPage />} />
          <Route path="/profile" element={<AdminProfile />} />
          <Route path="/cv" element={<CVUploader />} />
          <Route path="/quick-facts" element={<QuickFactsEditor />} />
          <Route path="/projects/*" element={<AdminProjects />} />
          <Route path="/skills/*" element={<AdminSkills />} />
          <Route path="/education/*" element={<AdminEducation />} />
          <Route path="/certificates/*" element={<AdminCertificates />} />
          <Route path="/testimonials/*" element={<AdminTestimonials />} />
          <Route path="/two-factor" element={<TwoFactorSetup />} />
          <Route path="/two-factor-diagnostic" element={<TwoFactorDiagnostic />} />
          <Route path="/change-password" element={<ChangePassword />} />
        </Routes>
      </div>
      
      {/* Floating Action Button - Mobile */}
      <div className="md:hidden fixed bottom-24 right-6 z-40">
        <Link
          to={
            location.pathname === '/admin/projects' ? '/admin/projects/new' :
            location.pathname === '/admin/skills' ? '/admin/skills/new' :
            location.pathname === '/admin/education' ? '/admin/education/new' :
            location.pathname === '/admin/certificates' ? '/admin/certificates/new' :
            location.pathname === '/admin/testimonials' ? '/admin/testimonials/new' :
            '#'
          }
          className={`flex items-center justify-center w-14 h-14 rounded-full bg-accent text-white shadow-lg hover:bg-accent/90 transition-colors ${
            location.pathname === '/admin' || 
            location.pathname === '/admin/profile' || 
            location.pathname === '/admin/main-page' ||
            location.pathname === '/admin/quick-facts' ||
            location.pathname === '/admin/cv' ||
            location.pathname === '/admin/two-factor' ||
            location.pathname === '/admin/two-factor-diagnostic' ||
            location.pathname === '/admin/change-password' ? 'hidden' : ''
          }`}
        >
          <Plus size={24} />
        </Link>
      </div>
    </div>
  );
}