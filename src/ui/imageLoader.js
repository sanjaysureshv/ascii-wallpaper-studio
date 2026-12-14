/**
 * Decode user photos: PNG, JPG, WebP natively, and iPhone HEIC/HEIF.
 * Safari decodes HEIC itself; elsewhere a small decoder (heic2any, MIT) is
 * fetched from a CDN the first time a HEIC file is dropped, and only then.
 */

const HEIC_DECODER_URL = 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js';

export const ACCEPT = 'image/png,image/jpeg,image/webp,image/*,.heic,.heif';

export const isHeic = (file) => /image\/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name || '');

export const isSupportedImage = (file) => (file.type || '').startsWith('image/') || isHeic(file);

let decoderPromise = null;

function loadHeicDecoder() {
  decoderPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = HEIC_DECODER_URL;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.onload = () => (window.heic2any ? resolve(window.heic2any) : reject(new Error('The HEIC decoder did not load')));
    script.onerror = () => {
      decoderPromise = null;
      reject(new Error('Could not download the HEIC decoder (are you offline?)'));
    };
    document.head.append(script);
  });
  return decoderPromise;
}

async function decodeBlob(blob) {
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
  return { img, url };
}

/** Decode a File to { img, url }. The caller owns `url` and should revoke it when done. */
export async function decodeImageFile(file) {
  try {
    return await decodeBlob(file);
  } catch {
    if (!isHeic(file)) throw new Error('Could not read that image');
  }
  const heic2any = await loadHeicDecoder();
  const converted = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.92 });
  return decodeBlob(Array.isArray(converted) ? converted[0] : converted);
}
