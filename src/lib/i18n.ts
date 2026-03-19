import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  fr: {
    translation: {
      nav: { home: 'Accueil', services: 'Services', resources: 'Ressources', news: 'Actualités', faq: 'FAQ', contact: 'Contact', login: 'Connexion', register: 'Créer un compte', create: 'Créer', dashboard: 'Tableau de bord', logout: 'Déconnexion', profile: 'Profil', invoices: 'Factures', myRequests: 'Mes demandes' },
      hero: { title: 'Transformez votre idée en une', highlight: 'entreprise viable', subtitle: 'Créer, gérer et accompagner votre entreprise en Côte d\'Ivoire et partout dans le monde.', cta: 'Créer mon entreprise', services: 'Nos services', search: 'Rechercher : droit des affaires, fiscalité, CNPS, création...' },
      services: { title: 'Nos Services', subtitle: 'Créer, gérer et accompagner votre entreprise en Côte d\'Ivoire et partout dans le monde.', online: '100% en ligne', fast: 'Rapide & efficace', secure: 'Sécurisé', support: 'Support dédié', noTravel: 'Pas besoin de vous déplacer', optimized: 'Délais optimisés', protected: 'Paiement et données protégés', team: 'Équipe réactive à votre écoute' },
      form: { companyName: 'Nom de l\'entreprise', companyType: 'Type de société', activity: 'Activité', capital: 'Capital social', submit: 'Soumettre ma demande', submitting: 'Envoi en cours...', success: 'Votre demande a été soumise avec succès !', managerInfo: 'Informations du gérant', associates: 'Associés', addAssociate: 'Ajouter un associé', fullName: 'Nom complet', email: 'Email', phone: 'Téléphone', address: 'Adresse', city: 'Ville', region: 'Région', profession: 'Profession', maritalStatus: 'Statut matrimonial', maritalRegime: 'Régime matrimonial', mandateDuration: 'Durée du mandat', sigle: 'Sigle', bp: 'Boîte postale' },
      footer: { about: 'À propos', legal: 'Mentions légales', privacy: 'Politique de confidentialité', terms: 'Conditions d\'utilisation', contact: 'Contact', rights: 'Tous droits réservés' },
      auth: { login: 'Connexion', register: 'Inscription', email: 'Email', password: 'Mot de passe', confirmPassword: 'Confirmer le mot de passe', forgotPassword: 'Mot de passe oublié ?', noAccount: 'Pas encore de compte ?', hasAccount: 'Déjà un compte ?', compromisedPassword: 'Ce mot de passe a été compromis dans une fuite de données. Veuillez en choisir un autre.' },
      admin: { dashboard: 'Tableau de bord', requests: 'Demandes', users: 'Utilisateurs', articles: 'Articles', pages: 'Pages', faq: 'FAQ', settings: 'Paramètres', invoices: 'Factures', tickets: 'Tickets', stats: 'Statistiques', team: 'Équipe', testimonials: 'Témoignages', companies: 'Entreprises', newArticle: 'Nouvel article', generateAI: 'Générer avec l\'IA', publish: 'Publier', save: 'Enregistrer', delete: 'Supprimer', edit: 'Modifier' },
      share: { title: 'Partager cet article', facebook: 'Facebook', twitter: 'Twitter', linkedin: 'LinkedIn', whatsapp: 'WhatsApp', telegram: 'Telegram', copy: 'Copier le lien', copied: 'Lien copié !' },
      invoices: { title: 'Mes Factures', pending: 'En attente', paid: 'Payée', overdue: 'En retard', pay: 'Payer maintenant', amount: 'Montant', date: 'Date', status: 'Statut', description: 'Description', noInvoices: 'Aucune facture pour le moment.' },
      common: { loading: 'Chargement...', error: 'Une erreur est survenue', retry: 'Réessayer', save: 'Enregistrer', cancel: 'Annuler', delete: 'Supprimer', edit: 'Modifier', create: 'Créer', search: 'Rechercher', noResults: 'Aucun résultat', back: 'Retour' }
    }
  },
  en: {
    translation: {
      nav: { home: 'Home', services: 'Services', resources: 'Resources', news: 'News', faq: 'FAQ', contact: 'Contact', login: 'Login', register: 'Sign up', create: 'Create', dashboard: 'Dashboard', logout: 'Logout', profile: 'Profile', invoices: 'Invoices', myRequests: 'My requests' },
      hero: { title: 'Transform your idea into a', highlight: 'viable business', subtitle: 'Create, manage and support your business in Ivory Coast and worldwide.', cta: 'Create my company', services: 'Our services', search: 'Search: business law, taxation, CNPS, creation...' },
      services: { title: 'Our Services', subtitle: 'Create, manage and support your business in Ivory Coast and worldwide.', online: '100% online', fast: 'Fast & efficient', secure: 'Secure', support: 'Dedicated support', noTravel: 'No need to travel', optimized: 'Optimized timelines', protected: 'Protected payment and data', team: 'Responsive team at your service' },
      form: { companyName: 'Company name', companyType: 'Company type', activity: 'Activity', capital: 'Share capital', submit: 'Submit my request', submitting: 'Submitting...', success: 'Your request has been submitted successfully!', managerInfo: 'Manager information', associates: 'Associates', addAssociate: 'Add associate', fullName: 'Full name', email: 'Email', phone: 'Phone', address: 'Address', city: 'City', region: 'Region', profession: 'Profession', maritalStatus: 'Marital status', maritalRegime: 'Marital regime', mandateDuration: 'Mandate duration', sigle: 'Abbreviation', bp: 'P.O. Box' },
      footer: { about: 'About', legal: 'Legal notice', privacy: 'Privacy policy', terms: 'Terms of use', contact: 'Contact', rights: 'All rights reserved' },
      auth: { login: 'Login', register: 'Sign up', email: 'Email', password: 'Password', confirmPassword: 'Confirm password', forgotPassword: 'Forgot password?', noAccount: 'No account yet?', hasAccount: 'Already have an account?', compromisedPassword: 'This password has been compromised in a data breach. Please choose another one.' },
      admin: { dashboard: 'Dashboard', requests: 'Requests', users: 'Users', articles: 'Articles', pages: 'Pages', faq: 'FAQ', settings: 'Settings', invoices: 'Invoices', tickets: 'Tickets', stats: 'Statistics', team: 'Team', testimonials: 'Testimonials', companies: 'Companies', newArticle: 'New article', generateAI: 'Generate with AI', publish: 'Publish', save: 'Save', delete: 'Delete', edit: 'Edit' },
      share: { title: 'Share this article', facebook: 'Facebook', twitter: 'Twitter', linkedin: 'LinkedIn', whatsapp: 'WhatsApp', telegram: 'Telegram', copy: 'Copy link', copied: 'Link copied!' },
      invoices: { title: 'My Invoices', pending: 'Pending', paid: 'Paid', overdue: 'Overdue', pay: 'Pay now', amount: 'Amount', date: 'Date', status: 'Status', description: 'Description', noInvoices: 'No invoices yet.' },
      common: { loading: 'Loading...', error: 'An error occurred', retry: 'Retry', save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', create: 'Create', search: 'Search', noResults: 'No results', back: 'Back' }
    }
  },
  es: {
    translation: {
      nav: { home: 'Inicio', services: 'Servicios', resources: 'Recursos', news: 'Noticias', faq: 'FAQ', contact: 'Contacto', login: 'Iniciar sesión', register: 'Registrarse', create: 'Crear', dashboard: 'Panel', logout: 'Cerrar sesión', profile: 'Perfil', invoices: 'Facturas', myRequests: 'Mis solicitudes' },
      hero: { title: 'Transforma tu idea en un', highlight: 'negocio viable', subtitle: 'Crear, gestionar y acompañar tu empresa en Costa de Marfil y en todo el mundo.', cta: 'Crear mi empresa', services: 'Nuestros servicios', search: 'Buscar: derecho empresarial, fiscalidad, CNPS, creación...' },
      form: { companyName: 'Nombre de la empresa', companyType: 'Tipo de sociedad', activity: 'Actividad', capital: 'Capital social', submit: 'Enviar mi solicitud', submitting: 'Enviando...', success: '¡Su solicitud ha sido enviada con éxito!' },
      footer: { about: 'Acerca de', legal: 'Aviso legal', privacy: 'Política de privacidad', terms: 'Términos de uso', contact: 'Contacto', rights: 'Todos los derechos reservados' },
      common: { loading: 'Cargando...', error: 'Se produjo un error', retry: 'Reintentar', save: 'Guardar', cancel: 'Cancelar', delete: 'Eliminar', edit: 'Editar', create: 'Crear', search: 'Buscar', noResults: 'Sin resultados', back: 'Volver' }
    }
  }
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'fr',
  fallbackLng: 'fr',
  interpolation: { escapeValue: false }
});

export default i18n;
