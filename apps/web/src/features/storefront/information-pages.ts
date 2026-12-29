export type InformationPage = { eyebrow: string; title: string; intro: string; sections: Array<{ title: string; body: string; href?: string; action?: string }> };
export const informationPages: Record<string, InformationPage> = {
    about: { eyebrow: 'Our marketplace', title: 'The Makers Bazar', intro: 'Original things, local experiences and the people behind them.', sections: [
        { title: 'Made for discovery', body: 'Explore handmade products, food, digital goods, services, events and workshops from independent makers and businesses.' },
        { title: 'Meet the people behind the work', body: 'Vendor storefronts bring business stories and their published listings together. Discover makers serving your selected location.', href: '/vendors', action: 'Meet the makers' },
        { title: 'Start your own chapter', body: 'Tell us about your business and the products you want to offer. Our team reviews vendor applications before a store account is approved.', href: '/apply/vendor', action: 'Apply to sell' },
    ] },
    'how-to-sell': { eyebrow: 'Sell with us', title: 'How to become a seller', intro: 'Bring your business to The Makers Bazar in three steps.', sections: [
        { title: '1. Tell us about your business', body: 'Submit your personal and business details, product names, prices and actual product photos. Read and accept the marketplace terms before sending your application.', href: '/apply/vendor', action: 'Start your application' },
        { title: '2. Follow your application', body: 'Save your application tracking ID. Use it with your application email to check progress and any review notes. The registration response target is seven working days.', href: '/application-status', action: 'Track vendor request' },
        { title: '3. Set up your approved store', body: 'When your account is approved, use the credentials sent to your application email. Change the temporary password, complete your store settings and publish your listings from the vendor dashboard.', href: '/login', action: 'Vendor sign in' },
    ] },
    policies: { eyebrow: 'Marketplace information', title: 'Our policies', intro: 'Read the terms that apply to shopping, selling and using The Makers Bazar.', sections: [
        { title: 'Shipping & delivery', body: 'Delivery locations, available methods, charges and order updates.', href: '/policies/shipping', action: 'Read shipping policy' },
        { title: 'Returns & refunds', body: 'Return appeals, selected products and quantities, case reviews and refund updates.', href: '/policies/returns', action: 'Read refund policy' },
        { title: 'Privacy', body: 'How account, order and application information is used to operate the marketplace.', href: '/policies/privacy', action: 'Read privacy notice' },
        { title: 'Terms & conditions', body: 'Using accounts, placing orders and participating in the marketplace.', href: '/policies/terms', action: 'Read terms' },
        { title: 'Vendor policies', body: 'The responsibilities of businesses selling on the marketplace.', href: '/policies/vendor', action: 'Read vendor policies' },
    ] },
    careers: { eyebrow: 'Work with us', title: 'Careers at The Makers Bazar', intro: 'Help build a marketplace that brings independent makers and local communities together.', sections: [
        { title: 'Current opportunities', body: 'There are no published vacancies on this page at the moment. Future opportunities will be listed here.' },
        { title: 'Express your interest', body: 'Contact the marketplace team to ask about future roles or share the kind of work you would like to contribute.', href: '/contact', action: 'Contact the team' },
    ] },
    contact: { eyebrow: 'We are here to help', title: 'Customer support & contact', intro: 'Find answers, track a delivery or open a support case with the marketplace team.', sections: [
        { title: 'Shopping help & FAQs', body: 'Find answers about shopping, checkout, delivery, returns and your account. You can browse the help centre without signing in.', href: '/faq?audience=shopping', action: 'Browse shopping help' },
        { title: 'Track an order', body: 'Enter the order ID from your confirmation to see the latest status, tracking ID and courier details. This works for guest orders too.', href: '/track-order', action: 'Track your order' },
        { title: 'Customer support', body: 'For an order, delivery, return or refund, sign in and open a support case from your account. Keeping the conversation attached to your order helps the team review it.', href: '/dashboard/customer/support', action: 'Open customer support' },
        { title: 'Vendor support', body: 'Approved vendors can open support cases from their vendor workspace. Application questions and review notes are available through request tracking.', href: '/dashboard/vendor/cases', action: 'Open vendor support' },
        { title: 'Track an application', body: 'Check an application using the tracking ID and email address used when applying.', href: '/application-status', action: 'Track vendor request' },
        { title: 'Report a concern', body: 'Let the marketplace team know about a listing, vendor or marketplace concern using the report form.', href: '/report', action: 'Send a report' },
    ] },
    collabs: { eyebrow: 'Create together', title: 'Collabs with The Makers Bazar', intro: 'Connect your creativity with local makers and experiences.', sections: [
        { title: 'Affiliates & creators', body: 'Apply to join the creator programme and tell the marketplace team about your audience and work.', href: '/apply/influencer', action: 'Apply as a creator' },
        { title: 'Events & workshops', body: 'Explore published events and workshops, or apply to share your own offerings through the marketplace.', href: '/events', action: 'Explore events' },
        { title: 'Business collaborations', body: 'For a maker collaboration or business idea, contact the team through marketplace support.', href: '/contact', action: 'Contact us' },
    ] },
};
export const marketplaceFaqs = [
    ['What can I find on The Makers Bazar?', 'Browse current published products, food, services, digital goods, events and workshops from approved vendors.'],
    ['How can I return an order?', 'After delivery, open a return appeal for the affected product and quantity from your account. The deadline shown there depends on the configured return window.'],
    ['Can I buy from more than one maker?', 'You can add products from different shops to one cart. Checkout shows each vendor order and its delivery terms.'],
    ['How can I sell on The Makers Bazar?', 'Submit the vendor registration form with your business and product information. The marketplace team reviews the request before approving your store account.'],
    ['How do I track my vendor application?', 'Use Track vendor request in the footer. Enter your application ID and the email address used for registration to see the current status and review notes.'],
    ['Where can I find delivery costs?', 'Delivery options and fees depend on the vendor, product and destination. Review the delivery information on the listing and the final quote at checkout.'],
    ['How do I get help with an order?', 'Sign in to your customer account and open a support case for the affected order. Include a clear description and relevant evidence.'],
    ['How do events and workshops work?', 'Open a live listing to see its date, location, availability and price. Follow the booking or ticket instructions shown there.'],
    ['Where can I read community reviews?', 'The Testimonials page shows website and event experiences. Product-specific reviews remain on the relevant product pages.'],
    ['How do I use a wishlist?', 'Sign in to save products and experiences using their heart buttons. Your wishlists are available from the wishlist icon in the header.'],
] as const;
