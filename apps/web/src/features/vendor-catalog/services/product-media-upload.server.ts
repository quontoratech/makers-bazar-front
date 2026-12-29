import 'server-only';
import { NextResponse } from 'next/server';
import { siteConfig } from '@/lib/site-config';

const formats = { 'video/mp4': ['mp4'], 'video/webm': ['webm'], 'image/jpeg': ['jpg', 'jpeg'], 'image/png': ['png'], 'image/webp': ['webp'] } as Record<string, string[]>;
export async function uploadProductMedia(request: Request, auth: { token: string; session: { channelToken?: string } }) {
    try {
        const incoming = await request.formData(); const file = incoming.get('file'); const purpose = incoming.get('purpose');
        if (!(file instanceof File) || !['video', 'size-guide'].includes(String(purpose))) throw new Error('Choose a product video or size guide image');
        const video = purpose === 'video';
        const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
        if (!formats[file.type]?.includes(extension) || !file.type.startsWith(video ? 'video/' : 'image/')) throw new Error(video ? 'Choose an MP4 or WebM video' : 'Choose a JPG, PNG or WebP image');
        if (!file.size || file.size > (video ? 50 : 10) * 1024 * 1024) throw new Error(`File must be between 1 byte and ${video ? 50 : 10} MB`);
        const bytes = Buffer.from(await file.arrayBuffer());
        const valid = file.type === 'video/mp4' ? bytes.length > 12 && bytes.subarray(4, 8).toString() === 'ftyp'
            : file.type === 'video/webm' ? bytes.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])) && bytes.subarray(0, 4096).includes(Buffer.from('webm'))
            : file.type === 'image/png' ? bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
            : file.type === 'image/webp' ? bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP'
            : bytes[0] === 255 && bytes[1] === 216 && bytes[bytes.length - 2] === 255 && bytes[bytes.length - 1] === 217;
        if (!valid) throw new Error('File content does not match its format');
        const form = new FormData();
        form.set('operations', JSON.stringify({ query: 'mutation ProductMediaUpload($input: [CreateAssetInput!]!) { createAssets(input: $input) { __typename ... on Asset { id name source preview mimeType } ... on ErrorResult { errorCode message } } }', variables: { input: [{ file: null }] } }));
        form.set('map', JSON.stringify({ '0': ['variables.input.0.file'] })); form.set('0', file, file.name);
        const response = await fetch(siteConfig.adminApiUrl, { method: 'POST', headers: { authorization: `Bearer ${auth.token}`, ...(auth.session.channelToken ? { 'vendure-token': auth.session.channelToken } : {}) }, body: form, cache: 'no-store' });
        const payload = await response.json(); const asset = payload.data?.createAssets?.[0];
        if (!response.ok || payload.errors?.length || asset?.__typename !== 'Asset') throw new Error(asset?.message || payload.errors?.[0]?.message || 'Media upload failed');
        return NextResponse.json(asset, { status: 201 });
    } catch (error) { return NextResponse.json({ message: error instanceof Error ? error.message : 'Media upload failed' }, { status: 400 }); }
}
