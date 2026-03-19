import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthContext } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from 'sonner';
import { Eye, EyeOff, AlertTriangle } from 'lucide-react';

async function checkPasswordCompromised(password: string): Promise<boolean> {
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-1', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    const prefix = hashHex.substring(0, 5);
    const suffix = hashHex.substring(5);
    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
    const text = await response.text();
    return text.split('\n').some(line => line.startsWith(suffix));
  } catch {
    return false;
  }
}

export default function Register() {
  const { t } = useTranslation();
  const { signUp } = useAuthContext();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [compromised, setCompromised] = useState(false);

  const handlePasswordChange = async (val: string) => {
    setPassword(val);
    setCompromised(false);
    if (val.length >= 8) {
      const isCompromised = await checkPasswordCompromised(val);
      setCompromised(isCompromised);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) { toast.error('Les mots de passe ne correspondent pas'); return; }
    if (compromised) { toast.error(t('auth.compromisedPassword')); return; }
    setLoading(true);
    const { error } = await signUp(email, password, fullName);
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Inscription réussie ! Vérifiez votre email.');
      navigate('/login');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{t('auth.register')}</CardTitle>
          <CardDescription>Créez votre compte</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>{t('form.fullName')}</Label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div>
              <Label>{t('auth.email')}</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <Label>{t('auth.password')}</Label>
              <div className="relative">
                <Input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => handlePasswordChange(e.target.value)} required minLength={8} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {compromised && (
                <div className="mt-2 flex items-center gap-2 text-destructive text-sm bg-destructive/10 rounded-lg p-2">
                  <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                  <span>{t('auth.compromisedPassword')}</span>
                </div>
              )}
            </div>
            <div>
              <Label>{t('auth.confirmPassword')}</Label>
              <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
            </div>
            <Button type="submit" className="w-full" disabled={loading || compromised}>
              {loading ? t('form.submitting') : t('auth.register')}
            </Button>
          </form>
          <p className="text-center text-sm mt-4 text-muted-foreground">
            {t('auth.hasAccount')} <a href="/login" className="text-primary font-medium hover:underline">{t('auth.login')}</a>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
