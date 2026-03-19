import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminStats() {
  const { data: stats } = useQuery({
    queryKey: ['admin-stats-data'],
    queryFn: async () => {
      const [requests, invoices, users, articles] = await Promise.all([
        supabase.from('company_requests').select('status', { count: 'exact' }),
        supabase.from('invoices').select('status, amount'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('blog_posts').select('*', { count: 'exact', head: true }),
      ]);
      return {
        totalRequests: requests.count || 0,
        totalUsers: users.count || 0,
        totalArticles: articles.count || 0,
        invoiceData: invoices.data || [],
      };
    }
  });

  const totalRevenue = stats?.invoiceData?.filter(i => i.status === 'paid').reduce((sum, i) => sum + Number(i.amount), 0) || 0;
  const pendingRevenue = stats?.invoiceData?.filter(i => i.status === 'pending').reduce((sum, i) => sum + Number(i.amount), 0) || 0;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Statistiques</h1>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card><CardContent className="p-6"><p className="text-sm text-muted-foreground">Total demandes</p><p className="text-3xl font-bold">{stats?.totalRequests ?? 0}</p></CardContent></Card>
        <Card><CardContent className="p-6"><p className="text-sm text-muted-foreground">Utilisateurs</p><p className="text-3xl font-bold">{stats?.totalUsers ?? 0}</p></CardContent></Card>
        <Card><CardContent className="p-6"><p className="text-sm text-muted-foreground">Revenus encaissés</p><p className="text-3xl font-bold">{totalRevenue.toLocaleString()} XOF</p></CardContent></Card>
        <Card><CardContent className="p-6"><p className="text-sm text-muted-foreground">En attente</p><p className="text-3xl font-bold">{pendingRevenue.toLocaleString()} XOF</p></CardContent></Card>
      </div>
    </div>
  );
}
