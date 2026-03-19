import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  url: string;
  title: string;
  excerpt: string;
  image: string;
}

const socials = [
  { name: 'Facebook', icon: '📘', color: 'bg-[#1877F2]', getUrl: (url: string, title: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(title)}` },
  { name: 'Twitter', icon: '🐦', color: 'bg-[#1DA1F2]', getUrl: (url: string, title: string) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}` },
  { name: 'LinkedIn', icon: '💼', color: 'bg-[#0A66C2]', getUrl: (url: string, title: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
  { name: 'WhatsApp', icon: '💬', color: 'bg-[#25D366]', getUrl: (url: string, title: string, excerpt: string) => `https://wa.me/?text=${encodeURIComponent(`${title}\n\n${excerpt}\n\n${url}`)}` },
  { name: 'Telegram', icon: '✈️', color: 'bg-[#0088CC]', getUrl: (url: string, title: string) => `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}` },
  { name: 'Email', icon: '📧', color: 'bg-gray-600', getUrl: (url: string, title: string, excerpt: string) => `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${excerpt}\n\nLire l'article: ${url}`)}` },
];

export default function ShareDialog({ open, onOpenChange, url, title, excerpt, image }: ShareDialogProps) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success(t('share.copied'));
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('share.title')}</DialogTitle>
        </DialogHeader>

        {image && (
          <img src={image} alt={title} className="w-full rounded-lg aspect-video object-cover mb-4" />
        )}
        <p className="text-sm font-medium line-clamp-2 mb-1">{title}</p>
        <p className="text-xs text-muted-foreground line-clamp-2 mb-4">{excerpt}</p>

        <div className="grid grid-cols-3 gap-3">
          {socials.map(social => (
            <button
              key={social.name}
              onClick={() => window.open(social.getUrl(url, title, excerpt), '_blank', 'width=600,height=400')}
              className="flex flex-col items-center gap-1.5 p-3 rounded-lg hover:bg-muted transition-colors"
            >
              <span className="text-2xl">{social.icon}</span>
              <span className="text-xs font-medium">{social.name}</span>
            </button>
          ))}
        </div>

        <Button variant="outline" onClick={copyLink} className="w-full mt-2 gap-2">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? t('share.copied') : t('share.copy')}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
