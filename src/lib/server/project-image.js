import { error } from '@sveltejs/kit';

const formats = [
	{ mime: 'image/png', ext: 'png', prefix: [137, 80, 78, 71, 13, 10, 26, 10] },
	{ mime: 'image/jpeg', ext: 'jpg', prefix: [255, 216, 255] },
	{ mime: 'image/webp', ext: 'webp', prefix: [82, 73, 70, 70] }
];

export async function projectImage(file) {
	if (!(file instanceof File) || file.size < 16 || file.size > 5 * 1024 * 1024)
		error(400, 'Choose a PNG, JPEG or WebP image up to 5 MB.');
	const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
	const format = formats.find(
		(f) => f.mime === file.type && f.prefix.every((byte, index) => bytes[index] === byte)
	);
	if (!format || (format.ext === 'webp' && String.fromCharCode(...bytes.slice(8, 12)) !== 'WEBP'))
		error(400, 'The image format does not match its contents.');
	return { path: 'projects/' + crypto.randomUUID() + '.' + format.ext, contentType: format.mime };
}
