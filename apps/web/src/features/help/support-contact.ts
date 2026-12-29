export interface SupportContactSettings { email?: string; phone?: string; whatsapp?: string; hours?: string }
interface ContactLink { label: string; href: string }

function clean(value?: string, max = 254) {
    return value && !/[\u0000-\u001f\u007f]/.test(value) && value.length <= max ? value.trim() : '';
}
function emailLink(value?: string): ContactLink | null {
    const email = clean(value);
    if (!/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(email)) return null;
    return { label: email, href: `mailto:${encodeURIComponent(email).replace(/%40/g, '@')}` };
}
function phoneLink(value?: string): ContactLink | null {
    const label = clean(value, 40);
    if (!/^\+?[\d ()-]+$/.test(label)) return null;
    const number = label.replace(/[ ()-]/g, '');
    return /^\+?\d{7,15}$/.test(number) ? { label, href: `tel:${number}` } : null;
}
function whatsappLink(value?: string): ContactLink | null {
    const phone = phoneLink(value);
    const number = phone?.href.slice(4).replace(/^\+/, '');
    return phone && number && /^[1-9]\d{6,14}$/.test(number) ? { label: phone.label, href: `https://wa.me/${number}` } : null;
}

export function buildSupportContact(settings: SupportContactSettings) {
    const email = emailLink(settings.email);
    const phone = phoneLink(settings.phone);
    const whatsapp = whatsappLink(settings.whatsapp);
    const isSample = !email && !phone && !whatsapp;
    // Reserved example-domain and fictional 555 number: never publish a random person's details.
    return {
        email: isSample ? emailLink('support@makersbazar.example')! : email,
        phone: isSample ? phoneLink('+1 (202) 555-0147')! : phone,
        whatsapp,
        hours: clean(settings.hours, 180) || (isSample ? 'Monday–Saturday, 10am–6pm (Pakistan time)' : undefined),
        isSample,
    };
}

/** One public source for the header, footer, Help centre and contact page. */
export function getSupportContact() {
    return buildSupportContact({
        email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL,
        phone: process.env.NEXT_PUBLIC_SUPPORT_PHONE,
        whatsapp: process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP,
        hours: process.env.NEXT_PUBLIC_SUPPORT_HOURS,
    });
}
