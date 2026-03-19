import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';

export default function AdminRequests() {
  const { data: requests } = useQuery({
    queryKey: ['admin-all-requests'],
    queryFn: async () => {
      const { data } = await supabase.from('company_requests').select('*').order('created_at', { ascending: false });
      return data || [];
    }
  });

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    in_progress: 'bg-blue-100 text-blue-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Demandes de création</h1>
      <div className="space-y-3">
        {requests?.map(req => (
          <Card key={req.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">{req.company_name}</h3>
                  <p className="text-sm text-muted-foreground">{req.company_type} • {req.tracking_number}</p>
                  <p className="text-xs text-muted-foreground mt-1">{req.manager_name} • {req.email}</p>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2 py-1 rounded-full ${statusColors[req.status] || 'bg-gray-100'}`}>{req.status}</span>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(req.created_at).toLocaleDateString('fr')}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {!requests?.length && <p className="text-center text-muted-foreground py-8">Aucune demande</p>}
      </div>
    </div>
  );
}
