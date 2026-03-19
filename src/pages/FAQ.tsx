import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';

export default function FAQ() {
  const { t } = useTranslation();
  const { data: faqs, isLoading } = useQuery({
    queryKey: ['faq'],
    queryFn: async () => {
      const { data } = await supabase.from('faq').select('*').eq('is_published', true).order('sort_order');
      return data || [];
    }
  });

  const categories = [...new Set(faqs?.map(f => f.category) || [])];

  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold text-center mb-4">{t('nav.faq')}</h1>
      <p className="text-center text-muted-foreground mb-12">Trouvez rapidement les réponses à vos questions</p>
      
      {isLoading ? (
        <div className="text-center py-12">{t('common.loading')}</div>
      ) : (
        categories.map(cat => (
          <div key={cat} className="mb-8">
            <h2 className="text-lg font-semibold mb-4 text-primary capitalize">{cat}</h2>
            <div className="space-y-3">
              {faqs?.filter(f => f.category === cat).map(faq => (
                <Card key={faq.id}>
                  <CardContent className="p-5">
                    <h3 className="font-medium mb-2">{faq.question}</h3>
                    <p className="text-sm text-muted-foreground">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
