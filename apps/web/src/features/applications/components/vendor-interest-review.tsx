import { RoleApplicationSummary } from '@marketplace/contracts';

import { resolveCatalogAssetUrl } from '@/lib/catalog-asset-url';

function stringValue(value: unknown) {
    return typeof value === 'string' && value.trim() ? value.trim() : 'Not supplied';
}

function Detail({ title, value }: { title: string; value: unknown }) {
    return <div><dt className="text-sm font-bold text-[#61716a]">{title}</dt><dd className="mt-1 break-words text-base text-[#263830]">{stringValue(value)}</dd></div>;
}

export function VendorInterestReview({ application }: { application: RoleApplicationSummary }) {
    const data = application.profileData ?? {};
    const names = Array.isArray(data.productNames) ? data.productNames.filter((name): name is string => typeof name === 'string') : [];
    const photos = Array.isArray(data.productImages) ? data.productImages.filter((photo): photo is { id: string; name: string; preview: string } =>
        Boolean(photo && typeof photo === 'object' && typeof photo.preview === 'string' && typeof photo.name === 'string')) : [];
    return <div className="space-y-7 border-b border-[#dfe6e3] py-7">
        <section><h3 className="mb-4 font-display text-2xl text-[#255038]">Personal information</h3><dl className="grid gap-5 sm:grid-cols-2">
            <Detail title="Business owner full name" value={data.fullName ?? `${application.firstName} ${application.lastName}`} />
            <Detail title="Contact number" value={application.phoneNumber} />
            <Detail title="WhatsApp number" value={data.whatsappNumber} />
            <Detail title="Email address" value={application.emailAddress} />
        </dl></section>
        <section className="border-t border-[#e6ece8] pt-6"><h3 className="mb-4 font-display text-2xl text-[#255038]">Business information</h3><dl className="grid gap-5 sm:grid-cols-2">
            <Detail title="Brand name" value={application.displayName} />
            <Detail title="Business category" value={application.categories?.join(', ')} />
            <Detail title="Business address" value={data.businessAddress} />
            <Detail title="City of operations" value={data.city ?? application.operatingLocations?.join(', ')} />
            <Detail title="Business website" value={application.websiteUrl} />
            <Detail title="Instagram page" value={data.instagramUrl} />
            <div className="sm:col-span-2"><Detail title="Business description" value={application.description} /></div>
        </dl></section>
        <section className="border-t border-[#e6ece8] pt-6"><h3 className="mb-4 font-display text-2xl text-[#255038]">Product information</h3><dl className="grid gap-5 sm:grid-cols-2">
            <Detail title="Product names" value={names.join(', ')} />
            <Detail title="Product price range" value={data.priceRange} />
            <Detail title="Estimated number of products" value={data.estimatedProductCount == null ? undefined : String(data.estimatedProductCount)} />
            <Detail title="Business type" value={application.businessType === 'HOME_BASED' ? 'Homebased' : 'Commercial'} />
            <Detail title="Terms & conditions" value={data.acceptedTerms === true ? 'Accepted' : 'Not recorded'} />
            <Detail title="Real product photo declaration" value={data.confirmedRawPhotos === true ? 'Confirmed' : 'Not recorded'} />
        </dl>
            <h4 className="mt-6 text-sm font-bold text-[#61716a]">Product photos</h4>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{photos.map((photo, index) => <a key={`${photo.id}-${index}`} href={resolveCatalogAssetUrl(photo.preview)} target="_blank" rel="noreferrer" className="overflow-hidden rounded-lg border border-[#dce4e0] bg-[#f7faf8]"><img src={resolveCatalogAssetUrl(photo.preview)} alt={`Submitted product ${index + 1}: ${photo.name}`} className="aspect-square w-full object-cover" /><span className="block truncate p-2 text-xs text-[#52635c]">{photo.name}</span></a>)}</div>
        </section>
    </div>;
}
