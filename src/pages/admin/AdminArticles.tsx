import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

export default function AdminArticles() {
  const queryClient = useQueryClient();

  const { data: articles } = useQuery({
    queryKey: ['admin-articles'],
    queryFn: async () => {
      const { data } = await supabase.from('blog_posts').select('id, title, category, is_published, published_at, public_id, views_count').order('created_at', { ascending: false });
      return data || [];
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from('blog_posts').delete().eq('id', id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-articles'] });
      toast.success('Article supprimé');
    }
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Articles</h1>
        <Link to="/admin/articles/new">
          <Button className="gap-2"><Plus className="h-4 w-4" /> Nouvel article</Button>
        </Link>
      </div>

      <div className="space-y-3">
        {articles?.map(article => (
          <Card key={article.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <h3 className="font-medium">{article.title}</h3>
                <p className="text-sm text-muted-foreground">{article.category} • {article.views_count || 0} vues</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-1 rounded-full ${article.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                  {article.is_published ? 'Publié' : 'Brouillon'}
                </span>
                <Link to={`/admin/articles/${article.id}`}>
                  <Button variant="ghost" size="sm"><Edit className="h-4 w-4" /></Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={() => deleteMutation.mutate(article.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {!articles?.length && <p className="text-center text-muted-foreground py-8">Aucun article</p>}
      </div>
    </div>
  );
}
