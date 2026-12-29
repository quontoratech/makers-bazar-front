import { AuthShell } from '@/features/auth/components/auth-shell';
import { SignupForm } from '@/features/auth/components/signup-form';

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
    const { email } = await searchParams;
    return (
        <AuthShell
            eyebrow="Customer account"
            title="Shop, book and discover with confidence"
            description="Create a verified customer profile for orders, tickets, downloads, wishlists, rewards, messages, and support."
            alternateLabel="Already registered? Sign in"
            alternateHref="/login"
        >
            <SignupForm initialEmail={typeof email === 'string' ? email.slice(0, 254) : ''} />
        </AuthShell>
    );
}
