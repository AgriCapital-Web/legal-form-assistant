import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function Contact() {
  const { t } = useTranslation();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.from('contact_messages').insert(form as any);
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Message envoyé avec succès');
    setForm({ name: '', email: '', phone: '', subject: '', message: '' });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold text-center mb-12">{t('nav.contact')}</h1>
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold mb-6">Nous contacter</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3"><Mail className="h-5 w-5 text-primary" /><span>contact@legalform.ci</span></div>
            <div className="flex items-center gap-3"><Phone className="h-5 w-5 text-primary" /><span>+225 07 00 00 00 00</span></div>
            <div className="flex items-center gap-3"><MapPin className="h-5 w-5 text-primary" /><span>Abidjan, Côte d'Ivoire</span></div>
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><Label>Nom</Label><Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required /></div>
              <div><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required /></div>
              <div><Label>Téléphone</Label><Input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} /></div>
              <div><Label>Sujet</Label><Input value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} /></div>
              <div><Label>Message</Label><Textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} rows={5} required /></div>
              <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Envoi...' : 'Envoyer'}</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
