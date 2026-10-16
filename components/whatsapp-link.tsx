import {MessageCircle} from 'lucide-react';
import type {AppLocale} from '@/i18n/routing';

const copy: Record<AppLocale, {label: string; description: string}> = {
  en: {label: 'WhatsApp', description: 'Chat with us on WhatsApp'},
  es: {label: 'WhatsApp', description: 'Escríbanos por WhatsApp'},
  pt: {label: 'WhatsApp', description: 'Fale conosco pelo WhatsApp'}
};

export function WhatsAppLink({locale}: {locale: AppLocale}) {
  const text = copy[locale];

  return (
    <a
      className="whatsapp-link"
      href="https://wa.me/15734895885"
      target="_blank"
      rel="noopener noreferrer"
      aria-label={text.description}
      title={text.description}
    >
      <MessageCircle aria-hidden="true" size={20} />
      <span>{text.label}</span>
    </a>
  );
}
