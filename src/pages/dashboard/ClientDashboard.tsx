import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuthContext } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { FileText, Receipt, User, HelpCircle } from 'lucide-react';

export default function ClientDashboard() {
  const { user, loading } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [loading, user, navigate]);

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]">Chargement...</div>;
  if (!user) return null;

  const links = [
    { path: '/dashboard', icon: FileText, label: 'Mes demandes' },
    { path: '/dashboard/invoices', icon: Receipt, label: 'Mes factures' },
    { path: '/dashboard/profile', icon: User, label: 'Mon profil' },
    { path: '/dashboard/tickets', icon: HelpCircle, label: 'Support' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex gap-3 mb-8 overflow-x-auto">
        {links.map(l => (
          <Link key={l.path} to={l.path}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors ${
              location.pathname === l.path ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'
            }`}>
            <l.icon className="h-4 w-4" /> {l.label}
          </Link>
        ))}
      </div>
      <Outlet />
    </div>
  );
}
