/** One image drawn at a fixed size, ready to be encoded at several qualities. */
export interface RenderedImage {
  toDataUrl(quality: number): string;
}

/** Draws an image file with its longer side at most `maxSide` pixels. May throw if it cannot be read. */
export interface ImageProcessor {
  render(file: Blob, maxSide: number): Promise<RenderedImage>;
}

/** Browser implementation of the photo shrinking step (D-40): draws the file on a canvas. */
export const canvasImageProcessor: ImageProcessor = {
  async render(file, maxSide) {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) {
      bitmap.close();
      throw new Error('canvas 2d context not available');
    }
    // JPEG has no transparency: paint white first so transparent PNGs do not turn black.
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    return { toDataUrl: (quality) => canvas.toDataURL('image/jpeg', quality) };
  },
};
