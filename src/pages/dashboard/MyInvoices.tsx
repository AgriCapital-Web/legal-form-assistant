import { useQuery } from '@tanstack/react-query';
import { useAuthContext } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useState } from 'react';
import { ExternalLink, Receipt } from 'lucide-react';

export default function MyInvoices() {
  const { t } = useTranslation();
  const { user } = useAuthContext();
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  const { data: invoices } = useQuery({
    queryKey: ['my-invoices', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('invoices').select('*').eq('user_id', user!.id).order('created_at', { ascending: false });
      return data || [];
    },
    enabled: !!user
  });

  const handlePay = (invoice: any) => {
    // FedaPay redirect - the URL would be configured with FedaPay API
    const fedapayUrl = `https://checkout.fedapay.com?amount=${invoice.amount}&currency=${invoice.currency || 'XOF'}&description=${encodeURIComponent(invoice.description || 'Facture ' + invoice.invoice_number)}&callback_url=${encodeURIComponent(window.location.origin + '/dashboard/invoices')}`;
    window.open(fedapayUrl, '_blank');
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    paid: 'bg-green-100 text-green-700',
    overdue: 'bg-red-100 text-red-700',
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-6">{t('invoices.title')}</h2>
      <div className="space-y-3">
        {invoices?.map(inv => (
          <Card key={inv.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedInvoice(inv)}>
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Receipt className="h-8 w-8 text-muted-foreground" />
                <div>
                  <p className="font-medium">{inv.invoice_number}</p>
                  <p className="text-sm text-muted-foreground">{inv.description}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold">{Number(inv.amount).toLocaleString()} {inv.currency}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[inv.status || 'pending']}`}>{inv.status}</span>
              </div>
            </CardContent>
          </Card>
        ))}
        {!invoices?.length && <p className="text-center text-muted-foreground py-12">{t('invoices.noInvoices')}</p>}
      </div>

      <Dialog open={!!selectedInvoice} onOpenChange={() => setSelectedInvoice(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Facture {selectedInvoice?.invoice_number}</DialogTitle>
          </DialogHeader>
          {selectedInvoice && (
            <div className="space-y-4">
              <div className="border rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Description</span><span>{selectedInvoice.description}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Montant</span><span className="font-semibold">{Number(selectedInvoice.amount).toLocaleString()} {selectedInvoice.currency}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Statut</span><span className={`px-2 py-0.5 rounded-full text-xs ${statusColors[selectedInvoice.status || 'pending']}`}>{selectedInvoice.status}</span></div>
                {selectedInvoice.due_date && <div className="flex justify-between text-sm"><span className="text-muted-foreground">Échéance</span><span>{new Date(selectedInvoice.due_date).toLocaleDateString('fr')}</span></div>}
              </div>
              {selectedInvoice.status !== 'paid' && (
                <Button onClick={() => handlePay(selectedInvoice)} className="w-full gap-2 bg-secondary hover:bg-secondary/90">
                  <ExternalLink className="h-4 w-4" /> {t('invoices.pay')}
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
