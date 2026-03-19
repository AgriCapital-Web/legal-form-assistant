import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthContext } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';

const companyTypes = ['SARL', 'SAS', 'SA', 'SCI', 'EURL', 'Entreprise Individuelle', 'SASU', 'GIE'];
const regions = ['Abidjan', 'Yamoussoukro', 'Bouaké', 'San-Pédro', 'Daloa', 'Korhogo', 'Man', 'Gagnoa'];

interface Associate {
  full_name: string;
  email: string;
  phone: string;
  profession: string;
  residence_address: string;
  marital_status: string;
  marital_regime: string;
}

const emptyAssociate: Associate = { full_name: '', email: '', phone: '', profession: '', residence_address: '', marital_status: '', marital_regime: '' };

export default function CreateCompany() {
  const { t } = useTranslation();
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    company_name: '', company_type: 'SARL', sigle: '', activity: '', capital: '',
    address: '', city: '', region: '', bp: '', email: '', phone: '',
    manager_name: '', manager_email: '', manager_phone: '', manager_residence: '',
    manager_marital_status: '', manager_marital_regime: '', manager_mandate_duration: '',
  });

  const [associates, setAssociates] = useState<Associate[]>([{ ...emptyAssociate }]);

  const updateForm = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));

  const updateAssociate = (index: number, key: keyof Associate, value: string) => {
    setAssociates(prev => prev.map((a, i) => i === index ? { ...a, [key]: value } : a));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast.error('Veuillez vous connecter'); navigate('/login'); return; }
    setLoading(true);

    const insertData: any = {
      ...form,
      user_id: user.id,
      status: 'pending',
      payment_status: 'unpaid',
      associates: associates.filter(a => a.full_name) as any,
    };
    const { data: request, error } = await supabase.from('company_requests').insert(insertData).select().single();

    if (error) {
      toast.error('Erreur: ' + error.message);
      setLoading(false);
      return;
    }

    // Insert associates in separate table
    const validAssociates = associates.filter(a => a.full_name);
    if (validAssociates.length > 0 && request) {
      await supabase.from('company_associates').insert(
        validAssociates.map(a => ({ ...a, company_request_id: request.id }))
      );
    }

    toast.success(t('form.success'));
    setLoading(false);
    // Reset form for next request
    setForm({ company_name: '', company_type: 'SARL', sigle: '', activity: '', capital: '', address: '', city: '', region: '', bp: '', email: '', phone: '', manager_name: '', manager_email: '', manager_phone: '', manager_residence: '', manager_marital_status: '', manager_marital_regime: '', manager_mandate_duration: '' });
    setAssociates([{ ...emptyAssociate }]);
    setStep(1);
    navigate('/dashboard');
  };

  const InputField = ({ label, name, type = 'text', required = false }: { label: string; name: string; type?: string; required?: boolean }) => (
    <div>
      <Label>{label}</Label>
      <Input type={type} value={(form as any)[name]} onChange={(e) => updateForm(name, e.target.value)} required={required} />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Créer mon entreprise</CardTitle>
          <CardDescription>Remplissez le formulaire ci-dessous. Aucun paiement n'est requis à cette étape.</CardDescription>
          <div className="flex justify-center gap-2 mt-4">
            {[1, 2, 3].map(s => (
              <div key={s} className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${step >= s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>{s}</div>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            {step === 1 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Informations de l'entreprise</h3>
                <InputField label={t('form.companyName')} name="company_name" required />
                <div>
                  <Label>{t('form.companyType')}</Label>
                  <Select value={form.company_type} onValueChange={(v) => updateForm('company_type', v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {companyTypes.map(ct => <SelectItem key={ct} value={ct}>{ct}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <InputField label={t('form.sigle')} name="sigle" />
                <InputField label={t('form.activity')} name="activity" required />
                <InputField label={t('form.capital')} name="capital" />
                <InputField label={t('form.address')} name="address" />
                <div className="grid grid-cols-2 gap-4">
                  <InputField label={t('form.city')} name="city" />
                  <div>
                    <Label>{t('form.region')}</Label>
                    <Select value={form.region} onValueChange={(v) => updateForm('region', v)}>
                      <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                      <SelectContent>
                        {regions.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <InputField label={t('form.bp')} name="bp" />
                <div className="grid grid-cols-2 gap-4">
                  <InputField label={t('form.email')} name="email" type="email" />
                  <InputField label={t('form.phone')} name="phone" type="tel" />
                </div>
                <Button type="button" onClick={() => setStep(2)} className="w-full">Suivant</Button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">{t('form.managerInfo')}</h3>
                <InputField label={t('form.fullName')} name="manager_name" required />
                <div className="grid grid-cols-2 gap-4">
                  <InputField label={t('form.email')} name="manager_email" type="email" />
                  <InputField label={t('form.phone')} name="manager_phone" type="tel" />
                </div>
                <InputField label={t('form.address')} name="manager_residence" />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>{t('form.maritalStatus')}</Label>
                    <Select value={form.manager_marital_status} onValueChange={(v) => updateForm('manager_marital_status', v)}>
                      <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                      <SelectContent>
                        {['Célibataire', 'Marié(e)', 'Divorcé(e)', 'Veuf/Veuve'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>{t('form.maritalRegime')}</Label>
                    <Select value={form.manager_marital_regime} onValueChange={(v) => updateForm('manager_marital_regime', v)}>
                      <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                      <SelectContent>
                        {['Communauté de biens', 'Séparation de biens', 'Communauté réduite aux acquêts'].map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <InputField label={t('form.mandateDuration')} name="manager_mandate_duration" />
                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">Précédent</Button>
                  <Button type="button" onClick={() => setStep(3)} className="flex-1">Suivant</Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">{t('form.associates')}</h3>
                {associates.map((assoc, i) => (
                  <Card key={i} className="p-4">
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-medium text-sm">Associé {i + 1}</span>
                      {associates.length > 1 && (
                        <Button type="button" variant="ghost" size="sm" onClick={() => setAssociates(prev => prev.filter((_, idx) => idx !== i))}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                    <div className="space-y-3">
                      <div>
                        <Label>{t('form.fullName')}</Label>
                        <Input value={assoc.full_name} onChange={(e) => updateAssociate(i, 'full_name', e.target.value)} />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div><Label>{t('form.email')}</Label><Input value={assoc.email} onChange={(e) => updateAssociate(i, 'email', e.target.value)} /></div>
                        <div><Label>{t('form.phone')}</Label><Input value={assoc.phone} onChange={(e) => updateAssociate(i, 'phone', e.target.value)} /></div>
                      </div>
                      <div><Label>{t('form.profession')}</Label><Input value={assoc.profession} onChange={(e) => updateAssociate(i, 'profession', e.target.value)} /></div>
                      <div><Label>{t('form.address')}</Label><Input value={assoc.residence_address} onChange={(e) => updateAssociate(i, 'residence_address', e.target.value)} /></div>
                    </div>
                  </Card>
                ))}
                <Button type="button" variant="outline" onClick={() => setAssociates(prev => [...prev, { ...emptyAssociate }])} className="w-full gap-2">
                  <Plus className="h-4 w-4" /> {t('form.addAssociate')}
                </Button>
                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={() => setStep(2)} className="flex-1">Précédent</Button>
                  <Button type="submit" disabled={loading} className="flex-1 bg-primary">
                    {loading ? t('form.submitting') : t('form.submit')}
                  </Button>
                </div>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
