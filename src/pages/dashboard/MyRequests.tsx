import { useQuery } from '@tanstack/react-query';
import { useAuthContext } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';

export default function MyRequests() {
  const { user } = useAuthContext();
  const navigate = useNavigate();

  const { data: requests } = useQuery({
    queryKey: ['my-requests', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('company_requests').select('*').eq('user_id', user!.id).order('created_at', { ascending: false });
      return data || [];
    },
    enabled: !!user
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Mes demandes</h2>
        <Button onClick={() => navigate('/create')} className="gap-2"><Plus className="h-4 w-4" /> Nouvelle demande</Button>
      </div>
      <div className="space-y-3">
        {requests?.map(req => (
          <Card key={req.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <h3 className="font-medium">{req.company_name}</h3>
                <p className="text-sm text-muted-foreground">{req.company_type} • N°{req.tracking_number}</p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full ${req.status === 'completed' ? 'bg-green-100 text-green-700' : req.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>
                {req.status}
              </span>
            </CardContent>
          </Card>
        ))}
        {!requests?.length && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">Aucune demande pour le moment</p>
            <Button onClick={() => navigate('/create')}>Créer ma première entreprise</Button>
          </div>
        )}
      </div>
    </div>
  );
}
