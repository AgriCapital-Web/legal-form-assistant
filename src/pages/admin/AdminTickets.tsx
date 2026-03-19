import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';

export default function AdminTickets() {
  const { data: tickets } = useQuery({
    queryKey: ['admin-tickets'],
    queryFn: async () => {
      const { data } = await supabase.from('support_tickets').select('*').order('created_at', { ascending: false });
      return data || [];
    }
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Tickets de support</h1>
      <div className="space-y-3">
        {tickets?.map(ticket => (
          <Card key={ticket.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <h3 className="font-medium">{ticket.subject}</h3>
                <p className="text-sm text-muted-foreground line-clamp-1">{ticket.message}</p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full ${ticket.status === 'open' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>{ticket.status}</span>
            </CardContent>
          </Card>
        ))}
        {!tickets?.length && <p className="text-center text-muted-foreground py-8">Aucun ticket</p>}
      </div>
    </div>
  );
}
