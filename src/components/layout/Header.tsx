import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthContext } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Menu, X, ChevronDown, LogOut, User, Globe } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const languages = [
  { code: 'fr', label: 'FR' },
  { code: 'en', label: 'EN' },
  { code: 'es', label: 'ES' },
];

export default function Header() {
  const { t, i18n } = useTranslation();
  const { user, isAdmin, signOut } = useAuthContext();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">LF</span>
          </div>
          <div>
            <span className="font-bold text-primary text-lg">Legal Form</span>
            <span className="block text-xs text-muted-foreground -mt-1">Création d'entreprise</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link to="/" className="text-sm font-medium hover:text-primary transition-colors">{t('nav.home')}</Link>
          <Link to="/services" className="text-sm font-medium hover:text-primary transition-colors">{t('nav.services')}</Link>
          <Link to="/actualites" className="text-sm font-medium hover:text-primary transition-colors">{t('nav.news')}</Link>
          <Link to="/faq" className="text-sm font-medium hover:text-primary transition-colors">{t('nav.faq')}</Link>
          <Link to="/contact" className="text-sm font-medium hover:text-primary transition-colors">{t('nav.contact')}</Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center border rounded-full overflow-hidden">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => i18n.changeLanguage(lang.code)}
                className={`px-2.5 py-1 text-xs font-medium transition-colors ${
                  i18n.language === lang.code ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-1">
                  <User className="h-4 w-4" />
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {isAdmin && (
                  <DropdownMenuItem onClick={() => navigate('/admin')}>
                    {t('nav.dashboard')}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                  {t('nav.myRequests')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/dashboard/invoices')}>
                  {t('nav.invoices')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/dashboard/profile')}>
                  {t('nav.profile')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  {t('nav.logout')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                {t('nav.login')}
              </Button>
              <Button size="sm" onClick={() => navigate('/create')} className="bg-secondary hover:bg-secondary/90 text-secondary-foreground">
                {t('nav.create')}
              </Button>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t bg-background p-4 space-y-3">
          <Link to="/" className="block py-2 text-sm" onClick={() => setMobileOpen(false)}>{t('nav.home')}</Link>
          <Link to="/services" className="block py-2 text-sm" onClick={() => setMobileOpen(false)}>{t('nav.services')}</Link>
          <Link to="/actualites" className="block py-2 text-sm" onClick={() => setMobileOpen(false)}>{t('nav.news')}</Link>
          <Link to="/faq" className="block py-2 text-sm" onClick={() => setMobileOpen(false)}>{t('nav.faq')}</Link>
          <Link to="/contact" className="block py-2 text-sm" onClick={() => setMobileOpen(false)}>{t('nav.contact')}</Link>
          <div className="flex gap-2 pt-2">
            {languages.map((lang) => (
              <button key={lang.code} onClick={() => { i18n.changeLanguage(lang.code); setMobileOpen(false); }}
                className={`px-3 py-1 text-xs rounded-full ${i18n.language === lang.code ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>{lang.label}</button>
            ))}
          </div>
          {!user ? (
            <div className="flex gap-2 pt-2">
              <Button size="sm" variant="outline" onClick={() => { navigate('/login'); setMobileOpen(false); }}>{t('nav.login')}</Button>
              <Button size="sm" onClick={() => { navigate('/create'); setMobileOpen(false); }}>{t('nav.create')}</Button>
            </div>
          ) : (
            <div className="space-y-2 pt-2">
              {isAdmin && <Link to="/admin" className="block py-2 text-sm" onClick={() => setMobileOpen(false)}>{t('nav.dashboard')}</Link>}
              <Link to="/dashboard" className="block py-2 text-sm" onClick={() => setMobileOpen(false)}>{t('nav.myRequests')}</Link>
              <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="text-sm text-destructive">{t('nav.logout')}</button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
