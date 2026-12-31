const DATA_IMAGE = /^data:image\/(png|jpeg|jpg|gif|webp|svg\+xml);base64,/i;

export function isStoredImage(src: string): boolean {
  return DATA_IMAGE.test(src) || src.startsWith('blob:');
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the image.'));
    reader.readAsDataURL(file);
  });
}

/** Keep a pasted address as a data URL when the browser can read the bytes. */
export async function imageFromUrl(url: string): Promise<string> {
  const trimmed = url.trim();
  if (!trimmed) throw new Error('Enter an image address.');
  if (isStoredImage(trimmed)) return trimmed;
  if (!/^https?:\/\//i.test(trimmed)) throw new Error('Use an http(s) address or a data URL.');
  try {
    const response = await fetch(trimmed);
    if (!response.ok) throw new Error('The image could not be fetched.');
    const blob = await response.blob();
    if (!blob.type.startsWith('image/')) throw new Error('That address is not an image.');
    return await readFileAsDataUrl(new File([blob], 'image', { type: blob.type }));
  } catch {
    return trimmed;
  }
}
