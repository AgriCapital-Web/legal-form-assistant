import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Users, Receipt, Building2 } from 'lucide-react';

export default function AdminDashboard() {
  const { data: requestsCount } = useQuery({
    queryKey: ['admin-requests-count'],
    queryFn: async () => {
      const { count } = await supabase.from('company_requests').select('*', { count: 'exact', head: true });
      return count || 0;
    }
  });

  const { data: usersCount } = useQuery({
    queryKey: ['admin-users-count'],
    queryFn: async () => {
      const { count } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      return count || 0;
    }
  });

  const { data: invoicesCount } = useQuery({
    queryKey: ['admin-invoices-count'],
    queryFn: async () => {
      const { count } = await supabase.from('invoices').select('*', { count: 'exact', head: true });
      return count || 0;
    }
  });

  const { data: articlesCount } = useQuery({
    queryKey: ['admin-articles-count'],
    queryFn: async () => {
      const { count } = await supabase.from('blog_posts').select('*', { count: 'exact', head: true });
      return count || 0;
    }
  });

  const stats = [
    { label: 'Demandes', value: requestsCount ?? 0, icon: FileText, color: 'text-blue-600' },
    { label: 'Utilisateurs', value: usersCount ?? 0, icon: Users, color: 'text-green-600' },
    { label: 'Factures', value: invoicesCount ?? 0, icon: Receipt, color: 'text-orange-600' },
    { label: 'Articles', value: articlesCount ?? 0, icon: Building2, color: 'text-purple-600' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Tableau de bord</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(stat => (
          <Card key={stat.label}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <stat.icon className={`h-10 w-10 ${stat.color} opacity-20`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-lg">Dernières demandes</CardTitle></CardHeader>
          <CardContent>
            <RecentRequests />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-lg">Activité récente</CardTitle></CardHeader>
          <CardContent>
            <RecentActivity />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function RecentRequests() {
  const { data: requests } = useQuery({
    queryKey: ['admin-recent-requests'],
    queryFn: async () => {
      const { data } = await supabase.from('company_requests').select('id, company_name, company_type, status, created_at').order('created_at', { ascending: false }).limit(5);
      return data || [];
    }
  });

  if (!requests?.length) return <p className="text-sm text-muted-foreground">Aucune demande</p>;
  return (
    <div className="space-y-3">
      {requests.map(r => (
        <div key={r.id} className="flex items-center justify-between text-sm">
          <div>
            <p className="font-medium">{r.company_name}</p>
            <p className="text-xs text-muted-foreground">{r.company_type}</p>
          </div>
          <span className={`text-xs px-2 py-1 rounded-full ${r.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : r.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
            {r.status}
          </span>
        </div>
      ))}
    </div>
  );
}

function RecentActivity() {
  const { data: messages } = useQuery({
    queryKey: ['admin-recent-contact'],
    queryFn: async () => {
      const { data } = await supabase.from('contact_messages').select('id, name, subject, created_at').order('created_at', { ascending: false }).limit(5);
      return data || [];
    }
  });

  if (!messages?.length) return <p className="text-sm text-muted-foreground">Aucune activité récente</p>;
  return (
    <div className="space-y-3">
      {messages.map(m => (
        <div key={m.id} className="text-sm">
          <p className="font-medium">{m.name}</p>
          <p className="text-xs text-muted-foreground">{m.subject}</p>
        </div>
      ))}
    </div>
  );
}
