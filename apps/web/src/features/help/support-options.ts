export const customerSupportOptions = [
    { id: 'order-help', title: 'Help with an order', description: 'Open or follow a return, refund or support case. Sign-in required.', href: '/dashboard/customer/support', icon: 'order' },
    { id: 'tracking', title: 'Track an order', description: 'Check order status and courier details. Guest orders welcome.', href: '/track-order', icon: 'tracking' },
    { id: 'faqs', title: 'Shopping help & FAQs', description: 'Answers about checkout, delivery, returns and your account.', href: '/faq?audience=shopping', icon: 'faq' },
    { id: 'contact', title: 'Help & Support centre', description: 'Contact details, support hours and more ways to get help.', href: '/help', icon: 'contact' },
] as const;
