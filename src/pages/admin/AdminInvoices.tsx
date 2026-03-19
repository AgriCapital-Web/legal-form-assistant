import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuthContext } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Plus, Eye } from 'lucide-react';
import { useState } from 'react';

export default function AdminInvoices() {
  const queryClient = useQueryClient();
  const { user } = useAuthContext();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ user_id: '', request_id: '', amount: '', description: '', due_date: '' });

  const { data: invoices } = useQuery({
    queryKey: ['admin-invoices'],
    queryFn: async () => {
      const { data } = await supabase.from('invoices').select('*').order('created_at', { ascending: false });
      return data || [];
    }
  });

  const { data: users } = useQuery({
    queryKey: ['admin-profiles'],
    queryFn: async () => {
      const { data } = await supabase.from('profiles').select('user_id, full_name, email');
      return data || [];
    }
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      await supabase.from('invoices').insert({
        user_id: form.user_id,
        request_id: form.request_id || null,
        amount: parseFloat(form.amount),
        description: form.description,
        due_date: form.due_date || null,
        created_by: user?.id,
      } as any);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-invoices'] });
      setDialogOpen(false);
      toast.success('Facture créée');
    }
  });

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    paid: 'bg-green-100 text-green-700',
    overdue: 'bg-red-100 text-red-700',
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Factures</h1>
        <Button onClick={() => setDialogOpen(true)} className="gap-2"><Plus className="h-4 w-4" /> Nouvelle facture</Button>
      </div>

      <div className="space-y-3">
        {invoices?.map(inv => (
          <Card key={inv.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="font-medium">{inv.invoice_number}</p>
                <p className="text-sm text-muted-foreground">{inv.description}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-semibold">{Number(inv.amount).toLocaleString()} {inv.currency}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${statusColors[inv.status || 'pending'] || ''}`}>{inv.status}</span>
              </div>
            </CardContent>
          </Card>
        ))}
        {!invoices?.length && <p className="text-center text-muted-foreground py-8">Aucune facture</p>}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nouvelle facture</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Client</Label>
              <Select value={form.user_id} onValueChange={v => setForm(p => ({ ...p, user_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Sélectionner un client" /></SelectTrigger>
                <SelectContent>
                  {users?.map(u => <SelectItem key={u.user_id} value={u.user_id}>{u.full_name} ({u.email})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Montant (XOF)</Label><Input type="number" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} /></div>
            <div><Label>Description</Label><Input value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} /></div>
            <div><Label>Date d'échéance</Label><Input type="date" value={form.due_date} onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))} /></div>
            <Button onClick={() => createMutation.mutate()} disabled={createMutation.isPending} className="w-full">
              {createMutation.isPending ? 'Création...' : 'Créer la facture'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
