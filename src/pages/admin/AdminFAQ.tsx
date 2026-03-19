import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function AdminFAQ() {
  const queryClient = useQueryClient();
  const [editingFaq, setEditingFaq] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ question: '', answer: '', category: 'general', sort_order: 0 });

  const { data: faqs } = useQuery({
    queryKey: ['admin-faq'],
    queryFn: async () => {
      const { data } = await supabase.from('faq').select('*').order('sort_order');
      return data || [];
    }
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editingFaq) {
        await supabase.from('faq').update(form as any).eq('id', editingFaq.id);
      } else {
        await supabase.from('faq').insert(form as any);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-faq'] });
      setDialogOpen(false);
      setEditingFaq(null);
      setForm({ question: '', answer: '', category: 'general', sort_order: 0 });
      toast.success('FAQ enregistrée');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from('faq').delete().eq('id', id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-faq'] });
      toast.success('FAQ supprimée');
    }
  });

  const openEdit = (faq: any) => {
    setEditingFaq(faq);
    setForm({ question: faq.question, answer: faq.answer, category: faq.category || 'general', sort_order: faq.sort_order || 0 });
    setDialogOpen(true);
  };

  const openNew = () => {
    setEditingFaq(null);
    setForm({ question: '', answer: '', category: 'general', sort_order: 0 });
    setDialogOpen(true);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">FAQ</h1>
        <Button onClick={openNew} className="gap-2"><Plus className="h-4 w-4" /> Ajouter</Button>
      </div>

      <div className="space-y-3">
        {faqs?.map(faq => (
          <Card key={faq.id}>
            <CardContent className="p-4 flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">{faq.category}</span>
                  <span className="text-xs text-muted-foreground">#{faq.sort_order}</span>
                </div>
                <h3 className="font-medium">{faq.question}</h3>
                <p className="text-sm text-muted-foreground mt-1">{faq.answer}</p>
              </div>
              <div className="flex gap-1 ml-4">
                <Button variant="ghost" size="sm" onClick={() => openEdit(faq)}><Edit className="h-4 w-4" /></Button>
                <Button variant="ghost" size="sm" onClick={() => deleteMutation.mutate(faq.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {!faqs?.length && <p className="text-center text-muted-foreground py-8">Aucune FAQ</p>}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingFaq ? 'Modifier la FAQ' : 'Nouvelle FAQ'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div><Label>Question</Label><Input value={form.question} onChange={e => setForm(p => ({ ...p, question: e.target.value }))} /></div>
            <div><Label>Réponse</Label><Textarea value={form.answer} onChange={e => setForm(p => ({ ...p, answer: e.target.value }))} rows={4} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Catégorie</Label><Input value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} /></div>
              <div><Label>Ordre</Label><Input type="number" value={form.sort_order} onChange={e => setForm(p => ({ ...p, sort_order: parseInt(e.target.value) || 0 }))} /></div>
            </div>
            <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="w-full">
              {saveMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
