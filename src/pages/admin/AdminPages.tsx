import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';

const pageKeys = [
  { key: 'conditions', title: 'Conditions d\'utilisation' },
  { key: 'confidentialite', title: 'Politique de confidentialité' },
];

export default function AdminPages() {
  const queryClient = useQueryClient();
  const [selectedPage, setSelectedPage] = useState('conditions');
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');

  const { data: pages } = useQuery({
    queryKey: ['admin-pages'],
    queryFn: async () => {
      const { data } = await supabase.from('page_contents').select('*');
      return data || [];
    }
  });

  useEffect(() => {
    const page = pages?.find(p => p.page_key === selectedPage);
    if (page) {
      setTitle(page.title);
      setContent(typeof page.content === 'string' ? page.content : JSON.stringify(page.content, null, 2));
    } else {
      setTitle(pageKeys.find(p => p.key === selectedPage)?.title || '');
      setContent('');
    }
  }, [selectedPage, pages]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const existing = pages?.find(p => p.page_key === selectedPage);
      let contentValue: any;
      try { contentValue = JSON.parse(content); } catch { contentValue = content; }
      if (existing) {
        await supabase.from('page_contents').update({ title, content: contentValue as any, updated_at: new Date().toISOString() }).eq('id', existing.id);
      } else {
        await supabase.from('page_contents').insert({ page_key: selectedPage, title, content: contentValue as any } as any);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-pages'] });
      toast.success('Page enregistrée');
    }
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Pages</h1>
      <div className="flex gap-3 mb-6">
        {pageKeys.map(p => (
          <Button key={p.key} variant={selectedPage === p.key ? 'default' : 'outline'} onClick={() => setSelectedPage(p.key)}>
            {p.title}
          </Button>
        ))}
      </div>
      <Card>
        <CardContent className="p-6 space-y-4">
          <div><Label>Titre</Label><Input value={title} onChange={e => setTitle(e.target.value)} /></div>
          <div><Label>Contenu (HTML)</Label><Textarea value={content} onChange={e => setContent(e.target.value)} rows={20} className="font-mono text-sm" /></div>
          <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
            {saveMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
