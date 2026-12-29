import type { Metadata } from 'next';
import { HelpSupportPage } from '@/features/help/components/help-support-page';

export const metadata: Metadata = { title: 'Help & Support', description: 'Customer support, contact details, order tracking, shopping FAQs and vendor help at The Makers Bazar.' };
export default function Page() { return <HelpSupportPage mode="help" />; }
