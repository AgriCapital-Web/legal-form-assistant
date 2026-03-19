import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Helmet } from 'react-helmet-async';
import ShareDialog from '@/components/ShareDialog';
import { Button } from '@/components/ui/button';
import { Share2, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function NewsDetail() {
  const { id } = useParams<{ id: string }>();
  const [shareOpen, setShareOpen] = useState(false);

  const { data: post, isLoading } = useQuery({
    queryKey: ['news-detail', id],
    queryFn: async () => {
      // Try by public_id first, then by uuid
      let { data } = await supabase.from('blog_posts').select('*').eq('public_id', id).single();
      if (!data) {
        const res = await supabase.from('blog_posts').select('*').eq('id', id).single();
        data = res.data;
      }
      if (data) {
        await supabase.rpc('increment_blog_views', { post_id: data.id });
      }
      return data;
    },
    enabled: !!id
  });

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-16 text-center">Chargement...</div>;
  if (!post) return <div className="max-w-3xl mx-auto px-4 py-16 text-center">Article non trouvé</div>;

  const articleUrl = `${window.location.origin}/actualites/${post.public_id || post.id}`;

  return (
    <>
      <Helmet>
        <title>{post.title} | Legal Form</title>
        <meta name="description" content={post.excerpt || ''} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt || ''} />
        <meta property="og:image" content={post.cover_image || ''} />
        <meta property="og:url" content={articleUrl} />
        <meta property="og:type" content="article" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={post.title} />
        <meta name="twitter:description" content={post.excerpt || ''} />
        <meta name="twitter:image" content={post.cover_image || ''} />
      </Helmet>

      <article className="max-w-3xl mx-auto px-4 py-12">
        <Link to="/actualites" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-6">
          <ArrowLeft className="h-4 w-4" /> Retour aux actualités
        </Link>

        {post.cover_image && (
          <img src={post.cover_image} alt={post.title} className="w-full rounded-xl mb-8 aspect-video object-cover" />
        )}

        <div className="flex items-center gap-3 mb-4">
          <span className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full">{post.category}</span>
          {post.published_at && (
            <span className="text-sm text-muted-foreground">{format(new Date(post.published_at), 'd MMMM yyyy', { locale: fr })}</span>
          )}
          <span className="text-sm text-muted-foreground">• {post.author_name}</span>
        </div>

        <h1 className="text-3xl font-bold mb-6">{post.title}</h1>

        <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: post.content }} />

        <div className="mt-8 pt-6 border-t flex justify-end">
          <Button variant="outline" onClick={() => setShareOpen(true)} className="gap-2">
            <Share2 className="h-4 w-4" /> Partager
          </Button>
        </div>
      </article>

      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        url={articleUrl}
        title={post.title}
        excerpt={post.excerpt || ''}
        image={post.cover_image || ''}
      />
    </>
  );
}
