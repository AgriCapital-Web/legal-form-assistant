import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useParams } from 'react-router-dom';

export default function LegalPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data: page, isLoading } = useQuery({
    queryKey: ['page', slug],
    queryFn: async () => {
      const { data } = await supabase.from('page_contents').select('*').eq('page_key', slug).single();
      return data;
    },
    enabled: !!slug
  });

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-16 text-center">Chargement...</div>;
  if (!page) return <div className="max-w-3xl mx-auto px-4 py-16 text-center">Page non trouvée</div>;

  const contentHtml = typeof page.content === 'string' ? page.content : JSON.stringify(page.content);

  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold mb-8">{page.title}</h1>
      <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: contentHtml }} />
    </div>
  );
}
