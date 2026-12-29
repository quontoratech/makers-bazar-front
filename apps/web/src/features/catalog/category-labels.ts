/** Shopper-facing wording only. Category codes, IDs and vendor-managed names stay intact. */
const categoryWording: Record<string, { label: string; description?: string }> = {
    'jewelry & accessories': { label: 'Jewelry & Accessories', description: 'Jewelry, hair accessories, scarves and other finishing touches.' },
    'clothing & shoes': { label: 'Clothing & Shoes', description: 'Clothes and footwear for women, men and children.' },
    'bags & purses': { label: 'Bags & Purses', description: 'Everyday bags, wallets, backpacks and travel bags.' },
    'home & living': { label: 'Home & Living', description: 'Decor, furniture, kitchen essentials and bedding.' },
    'food & beverages': { label: 'Food & Drinks', description: 'Homemade meals, baked treats, pantry favourites and drinks.' },
    'wedding & party': { label: 'Wedding & Party', description: 'Outfits, decorations and supplies for weddings and celebrations.' },
    'toys & entertainment': { label: 'Toys & Games', description: 'Toys, puzzles, games and creative activities for all ages.' },
    'art & collectibles': { label: 'Art & Collectibles', description: 'Paintings, prints, handmade art and collectible pieces.' },
    'craft supplies & tools': { label: 'Craft Supplies & Tools', description: 'Materials, kits, patterns and tools for your next craft project.' },
    'vintage': { label: 'Vintage & Antiques', description: 'Vintage clothes, accessories, home finds and antiques.' },
    'books, stationery & party supplies': { label: 'Books, Stationery & Party Supplies', description: 'Books, notebooks, planners, cards, gift wrap and paper party supplies.' },
    'beauty & personal care': { label: 'Beauty & Personal Care', description: 'Skincare, bath products, haircare and beauty essentials.' },
    'electronics & accessories': { label: 'Electronics & Accessories', description: 'Phone cases, computer accessories and useful tech extras.' },
    'pet supplies': { label: 'Pet Supplies', description: 'Food, toys, beds and accessories for your pets.' },
    'baby': { label: 'Baby & Nursery', description: 'Baby clothing, toys, gifts and nursery essentials.' },
    'digital products': { label: 'Digital Downloads', description: 'Downloadable planners, templates, artwork, books and digital resources.' },
    'gifts & hampers': { label: 'Gifts & Gift Boxes', description: 'Personal gifts, ready-made gift boxes and gift baskets.' },
    'wellness': { label: 'Wellness & Self Care', description: 'Self-care products, fitness essentials and wellbeing activities.' },
    'plants & gardening': { label: 'Plants & Gardening', description: 'Plants, pots, gardening tools and plant-care supplies.' },
    'services': { label: 'Services', description: 'Find help with design, photography, catering, beauty and more.' },
    'workshops': { label: 'Classes & Workshops', description: 'Learn a skill through creative, cooking and practical classes.' },
    'experiences': { label: 'Activities & Experiences', description: 'Book food experiences, visits, retreats and group activities.' },
    'events': { label: 'Events & Tickets', description: 'Find markets, festivals, exhibitions and community events.' },
    'beverages': { label: 'Drinks' },
    'gourmet': { label: 'Specialty Food' },
    'charcuterie boards': { label: 'Cheese & Snack Boards' },
    'consultancy': { label: 'Expert Advice' },
    'presets': { label: 'Photo Editing Presets' },
    'svg files': { label: 'SVG Design Files' },
    'cricut files': { label: 'Cricut Cutting Files' },
    'children learning': { label: 'Learning for Kids' },
    'eyelash': { label: 'Eyelash Services' },
    'eyebrow': { label: 'Eyebrow Services' },
    'nail artist': { label: 'Nail Services' },
};

function wording(name: string) {
    const key = name.trim().toLowerCase();
    return categoryWording[key] ?? Object.values(categoryWording).find(item => item.label.toLowerCase() === key);
}
export function shopperCategoryLabel(name: string) { return wording(name)?.label ?? name; }
export function shopperCategoryDescription(name: string, fallback?: string) { return wording(name)?.description ?? fallback; }

export function shopperCategoryTree<T extends { name: string; description?: string; breadcrumb?: string[]; children?: T[] }>(categories: T[]): T[] {
    return categories.map(category => ({
        ...category,
        name: shopperCategoryLabel(category.name),
        description: shopperCategoryDescription(category.name, category.description),
        ...(category.breadcrumb ? { breadcrumb: category.breadcrumb.map(shopperCategoryLabel) } : {}),
        ...(category.children ? { children: shopperCategoryTree(category.children) } : {}),
    }));
}

export function shopperProductTypeLabel(type: string) {
    const labels: Record<string, string> = { PHYSICAL: 'Physical Products', HANDMADE: 'Handmade', PERISHABLE: 'Food & Fresh Products', DIGITAL: 'Digital Downloads', SERVICE: 'Services', WORKSHOP: 'Classes & Workshops', EVENT: 'Events & Tickets', EXPERIENCE: 'Activities & Experiences', TICKET: 'Tickets' };
    return labels[type.toUpperCase()] ?? type.toLowerCase().split('_').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
}
