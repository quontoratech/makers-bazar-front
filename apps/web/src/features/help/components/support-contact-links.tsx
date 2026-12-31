import { Clock3, Mail, MessageCircle, Phone } from 'lucide-react';
import { getSupportContact } from '../support-contact';

export function SupportContactLinks({ layout = 'stacked', dark = false, showHours = true, compact = false }: { layout?: 'inline' | 'stacked'; dark?: boolean; showHours?: boolean; compact?: boolean }) {
    const contact = getSupportContact();
    const text = dark ? 'text-[#fdf9ea]/80' : 'text-[#40574a]';
    const hover = dark ? 'hover:text-white' : 'hover:text-[#8c6538]';
    const items = [{ id: 'email', icon: Mail, value: contact.email }, { id: 'phone', icon: Phone, value: contact.phone }, { id: 'whatsapp', icon: MessageCircle, value: contact.whatsapp }];
    return <div aria-label="Support contact details" data-support-contacts className={`${text} ${layout === 'inline' ? 'flex flex-wrap items-center gap-x-4 gap-y-1' : compact ? 'space-y-1.5' : 'space-y-3'}`}>
        {items.map(({ id, icon: Icon, value }) => value ? <a key={id} data-support-contact={id} href={value.href} aria-label={`${id === 'email' ? 'Email customer support' : id === 'phone' ? 'Call customer support' : 'WhatsApp customer support'}: ${value.label}`} target={id === 'whatsapp' ? '_blank' : undefined} rel={id === 'whatsapp' ? 'noopener noreferrer' : undefined} className={`flex min-w-0 items-center gap-2 text-xs underline-offset-4 ${compact ? 'min-h-7' : 'min-h-8'} hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 ${hover}`}><Icon aria-hidden="true" className="size-3.5 shrink-0" /><span className="break-all">{value.label}</span></a> : null)}
        {showHours && contact.hours ? <p className="flex items-start gap-2 text-[11px] leading-5"><Clock3 aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" /><span>{contact.hours}</span></p> : null}
    </div>;
}
