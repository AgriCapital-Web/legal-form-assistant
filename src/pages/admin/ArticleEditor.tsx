import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft, Sparkles, Save, Eye } from 'lucide-react';
import TipTapEditor from '@/components/TipTapEditor';

const categories = ['Juridique', 'Fiscalité', 'Entrepreneuriat', 'Investissement', 'Actualité', 'Guide'];

export default function ArticleEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = id === 'new';

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [category, setCategory] = useState('Juridique');
  const [coverImage, setCoverImage] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [generating, setGenerating] = useState(false);

  const { data: article } = useQuery({
    queryKey: ['admin-article', id],
    queryFn: async () => {
      if (isNew) return null;
      const { data } = await supabase.from('blog_posts').select('*').eq('id', id).single();
      return data;
    },
    enabled: !isNew
  });

  useEffect(() => {
    if (article) {
      setTitle(article.title);
      setContent(article.content);
      setExcerpt(article.excerpt || '');
      setCategory(article.category || 'Juridique');
      setCoverImage(article.cover_image || '');
      setIsPublished(article.is_published || false);
    }
  }, [article]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const publicId = Math.random().toString(36).substring(2, 10);
      const data: any = {
        title, content, excerpt, category, cover_image: coverImage, is_published: isPublished,
        published_at: isPublished ? new Date().toISOString() : null,
      };

      if (isNew) {
        data.public_id = publicId;
        data.slug = publicId;
        const { error } = await supabase.from('blog_posts').insert(data);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('blog_posts').update(data).eq('id', id);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success('Article enregistré');
      navigate('/admin/articles');
    },
    onError: (err: any) => toast.error(err.message)
  });

  const handleGenerateAI = async () => {
    if (!title.trim()) { toast.error('Entrez un titre ou un sujet'); return; }
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-article', {
        body: { topic: title, category }
      });
      if (error) throw error;
      if (data?.content) {
        setContent(data.content);
        if (data.excerpt) setExcerpt(data.excerpt);
        if (data.coverImage) setCoverImage(data.coverImage);
        toast.success('Article généré avec succès');
      }
    } catch (err: any) {
      toast.error('Erreur de génération: ' + (err.message || 'Erreur inconnue'));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate('/admin/articles')}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Retour
        </Button>
        <h1 className="text-2xl font-bold flex-1">{isNew ? 'Nouvel article' : 'Modifier l\'article'}</h1>
        <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="gap-2">
          <Save className="h-4 w-4" /> {saveMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
        </Button>
      </div>

      {/* AI Generation */}
      <Card className="mb-6 border-dashed border-primary/30 bg-primary/5">
        <CardContent className="p-4 flex items-center justify-between">
          <div>
            <p className="font-medium flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /> Génération IA avancée</p>
            <p className="text-sm text-muted-foreground">Écrivez même un simple mot, puis cliquez sur Générer pour créer un article complet</p>
          </div>
          <Button onClick={handleGenerateAI} disabled={generating} className="bg-primary gap-2">
            <Sparkles className="h-4 w-4" /> {generating ? 'Génération...' : 'Générer avec l\'IA'}
          </Button>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div><Label>Titre</Label><Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Titre de l'article" /></div>
          <div><Label>Extrait</Label><Input value={excerpt} onChange={e => setExcerpt(e.target.value)} placeholder="Résumé court de l'article" /></div>
          <div>
            <Label>Contenu</Label>
            <TipTapEditor content={content} onChange={setContent} />
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <Label>Catégorie</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div><Label>Image de couverture</Label><Input value={coverImage} onChange={e => setCoverImage(e.target.value)} placeholder="https://..." /></div>
          {coverImage && <img src={coverImage} alt="Cover" className="w-full rounded-lg aspect-video object-cover" />}
          <div className="flex items-center gap-3">
            <Switch checked={isPublished} onCheckedChange={setIsPublished} />
            <Label>Publier immédiatement</Label>
          </div>
        </div>
      </div>
    </div>
  );
}
