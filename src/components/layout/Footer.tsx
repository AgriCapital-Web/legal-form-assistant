import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="bg-foreground text-background/80">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-xs">LF</span>
              </div>
              <span className="font-bold text-lg text-background">Legal Form</span>
            </div>
            <p className="text-sm text-background/60">Création d'entreprise en Côte d'Ivoire et partout dans le monde.</p>
          </div>
          <div>
            <h3 className="font-semibold text-background mb-3">{t('nav.services')}</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/create" className="hover:text-background transition-colors">Création d'entreprise</Link></li>
              <li><Link to="/services" className="hover:text-background transition-colors">Services juridiques</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-background mb-3">{t('nav.resources')}</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/actualites" className="hover:text-background transition-colors">{t('nav.news')}</Link></li>
              <li><Link to="/faq" className="hover:text-background transition-colors">{t('nav.faq')}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-background mb-3">Légal</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/conditions" className="hover:text-background transition-colors">{t('footer.terms')}</Link></li>
              <li><Link to="/confidentialite" className="hover:text-background transition-colors">{t('footer.privacy')}</Link></li>
              <li><Link to="/contact" className="hover:text-background transition-colors">{t('footer.contact')}</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-background/10 mt-8 pt-8 text-center text-sm text-background/50">
          © {new Date().getFullYear()} Legal Form — Propulsé par IKNov. {t('footer.rights')}.
        </div>
      </div>
    </footer>
  );
}
