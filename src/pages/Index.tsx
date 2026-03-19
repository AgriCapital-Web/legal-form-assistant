import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Globe, Zap, Shield, Headphones, Search } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

export default function Index() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const { data: recentNews } = useQuery({
    queryKey: ['recent-news'],
    queryFn: async () => {
      const { data } = await supabase
        .from('blog_posts')
        .select('id, title, excerpt, cover_image, category, published_at, public_id')
        .eq('is_published', true)
        .order('published_at', { ascending: false })
        .limit(3);
      return data || [];
    }
  });

  const { data: faqs } = useQuery({
    queryKey: ['home-faq'],
    queryFn: async () => {
      const { data } = await supabase.from('faq').select('*').eq('is_published', true).order('sort_order').limit(5);
      return data || [];
    }
  });

  const features = [
    { icon: Globe, title: t('services.online'), desc: t('services.noTravel') },
    { icon: Zap, title: t('services.fast'), desc: t('services.optimized') },
    { icon: Shield, title: t('services.secure'), desc: t('services.protected') },
    { icon: Headphones, title: t('services.support'), desc: t('services.team') },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative py-20 lg:py-28 overflow-hidden" style={{ background: 'var(--hero-gradient)' }}>
        <div className="max-w-7xl mx-auto px-4 grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-white">
            <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-6">
              {t('hero.title')} <span className="text-secondary">{t('hero.highlight')}</span>
            </h1>
            <p className="text-lg text-white/80 mb-8">{t('hero.subtitle')}</p>

            <div className="flex items-center bg-white/10 backdrop-blur rounded-xl p-1.5 mb-6 max-w-lg">
              <Search className="h-5 w-5 text-white/60 ml-3" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && searchQuery && navigate(`/search?q=${encodeURIComponent(searchQuery)}`)}
                placeholder={t('hero.search')}
                className="flex-1 bg-transparent text-white placeholder:text-white/50 px-3 py-2.5 text-sm outline-none"
              />
              <Button size="sm" className="bg-secondary hover:bg-secondary/90" onClick={() => searchQuery && navigate(`/search?q=${encodeURIComponent(searchQuery)}`)}>
                <Search className="h-4 w-4 mr-1" /> {t('common.search')}
              </Button>
            </div>

            <div className="flex flex-wrap gap-3 mb-8">
              {['Comment créer une SARL en Côte d\'Ivoire ?', 'Fiscalité des entreprises zone OHADA'].map((q) => (
                <button key={q} onClick={() => navigate(`/search?q=${encodeURIComponent(q)}`)}
                  className="text-xs bg-white/10 hover:bg-white/20 text-white rounded-full px-3 py-1.5 transition-colors">{q}</button>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button size="lg" onClick={() => navigate('/create')} className="bg-secondary hover:bg-secondary/90 text-secondary-foreground gap-2">
                {t('hero.cta')} <ArrowRight className="h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate('/services')} className="border-white/30 text-white hover:bg-white/10">
                {t('hero.services')}
              </Button>
            </div>
          </div>

          <div className="hidden lg:block">
            {recentNews && recentNews.length > 0 && (
              <Card className="bg-white/10 backdrop-blur border-white/20 text-white">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-4 flex items-center gap-2">📰 Actualités</h3>
                  <div className="space-y-4">
                    {recentNews.map((post) => (
                      <Link key={post.id} to={`/actualites/${post.public_id || post.id}`} className="block hover:bg-white/5 rounded-lg p-3 -mx-3 transition-colors">
                        <span className="text-xs text-secondary">{post.category}</span>
                        <h4 className="font-medium text-sm mt-1 line-clamp-2">{post.title}</h4>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-4 -mt-8 relative z-10">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {features.map((f) => (
              <Card key={f.title} className="shadow-lg">
                <CardContent className="p-4 text-center">
                  <f.icon className="h-6 w-6 mx-auto mb-2 text-primary" />
                  <h3 className="font-semibold text-sm">{f.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">{t('services.title')}</h2>
          <p className="text-muted-foreground mb-12 max-w-2xl mx-auto">{t('services.subtitle')}</p>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { title: 'Création d\'entreprise', desc: 'SARL, SAS, SA, SCI, EURL, entreprise individuelle', icon: '🏢' },
              { title: 'Services juridiques', desc: 'Modification statutaire, dissolution, cession de parts', icon: '⚖️' },
              { title: 'Accompagnement', desc: 'Comptabilité, fiscalité, conseil juridique personnalisé', icon: '🤝' },
            ].map((s) => (
              <Card key={s.title} className="hover:shadow-lg transition-shadow group cursor-pointer" onClick={() => navigate('/services')}>
                <CardContent className="p-8">
                  <span className="text-4xl mb-4 block">{s.icon}</span>
                  <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">{s.title}</h3>
                  <p className="text-muted-foreground text-sm">{s.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      {faqs && faqs.length > 0 && (
        <section className="py-20 bg-muted/50">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">{t('nav.faq')}</h2>
            <div className="space-y-4">
              {faqs.map((faq) => (
                <Card key={faq.id}>
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-2">{faq.question}</h3>
                    <p className="text-sm text-muted-foreground">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-8">
              <Button variant="outline" onClick={() => navigate('/faq')} className="gap-2">
                Voir toutes les FAQ <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20" style={{ background: 'var(--hero-gradient)' }}>
        <div className="max-w-3xl mx-auto px-4 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Prêt à créer votre entreprise ?</h2>
          <p className="text-white/80 mb-8">Commencez dès maintenant et recevez votre dossier complet en quelques jours.</p>
          <Button size="lg" className="bg-secondary hover:bg-secondary/90" onClick={() => navigate('/create')}>
            {t('hero.cta')} <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </section>
    </div>
  );
}
