import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthContext } from '@/contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard, FileText, Users, Newspaper, HelpCircle, Settings, Receipt, Ticket, BarChart3, LogOut, MessageSquare, Building2 } from 'lucide-react';
import { useEffect } from 'react';

const menuItems = [
  { path: '/admin', icon: LayoutDashboard, label: 'dashboard' },
  { path: '/admin/requests', icon: FileText, label: 'requests' },
  { path: '/admin/invoices', icon: Receipt, label: 'invoices' },
  { path: '/admin/articles', icon: Newspaper, label: 'articles' },
  { path: '/admin/pages', icon: FileText, label: 'pages' },
  { path: '/admin/faq', icon: HelpCircle, label: 'faq' },
  { path: '/admin/users', icon: Users, label: 'users' },
  { path: '/admin/companies', icon: Building2, label: 'companies' },
  { path: '/admin/tickets', icon: Ticket, label: 'tickets' },
  { path: '/admin/messages', icon: MessageSquare, label: 'Contact' },
  { path: '/admin/stats', icon: BarChart3, label: 'stats' },
  { path: '/admin/settings', icon: Settings, label: 'settings' },
];

export default function AdminLayout() {
  const { isAdmin, loading, signOut } = useAuthContext();
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    if (!loading && !isAdmin) navigate('/login');
  }, [loading, isAdmin, navigate]);

  if (loading) return <div className="flex items-center justify-center min-h-screen">Chargement...</div>;
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 bg-sidebar-background text-sidebar-foreground flex flex-col border-r border-sidebar-border">
        <div className="p-4 border-b border-sidebar-border">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
              <span className="text-sidebar-primary-foreground font-bold text-xs">LF</span>
            </div>
            <span className="font-bold text-sidebar-foreground">Admin</span>
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {menuItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                location.pathname === item.path ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : 'hover:bg-sidebar-accent/50'
              }`}
            >
              <item.icon className="h-4 w-4" />
              {t(`admin.${item.label}`, item.label)}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-sidebar-border">
          <button onClick={() => signOut().then(() => navigate('/'))} className="flex items-center gap-3 px-3 py-2 text-sm w-full hover:bg-sidebar-accent/50 rounded-lg">
            <LogOut className="h-4 w-4" /> Déconnexion
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto bg-muted/30">
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
