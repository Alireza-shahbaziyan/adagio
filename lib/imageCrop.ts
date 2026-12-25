/** Interactive crop geometry for the 1:1 profile picture cropper. */

export interface CropState {
  /** Horizontal offset of the image center relative to the viewport center (px). */
  x: number;
  /** Vertical offset of the image center relative to the viewport center (px). */
  y: number;
  /** Zoom factor; 1 fits the image to cover the square viewport. */
  zoom: number;
}

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Scale at which the image just covers the square viewport (zoom = 1). */
export function coverScale(
  naturalWidth: number,
  naturalHeight: number,
  viewport: number,
): number {
  return Math.max(viewport / naturalWidth, viewport / naturalHeight);
}

function clampOffset(
  offset: number,
  displayed: number,
  viewport: number,
): number {
  const limit = Math.max(0, (displayed - viewport) / 2);
  return clamp(offset, -limit, limit);
}

/** Keeps pan offsets and zoom inside the bounds where the viewport stays covered. */
export function clampCrop(
  crop: CropState,
  naturalWidth: number,
  naturalHeight: number,
  viewport: number,
): CropState {
  const zoom = clamp(crop.zoom, MIN_ZOOM, MAX_ZOOM);
  const scale = coverScale(naturalWidth, naturalHeight, viewport) * zoom;
  return {
    zoom,
    x: clampOffset(crop.x, naturalWidth * scale, viewport),
    y: clampOffset(crop.y, naturalHeight * scale, viewport),
  };
}

/** The square region of the natural image currently visible in the viewport. */
export function cropSourceRect(
  crop: CropState,
  naturalWidth: number,
  naturalHeight: number,
  viewport: number,
): { sx: number; sy: number; sw: number; sh: number } {
  const scale = coverScale(naturalWidth, naturalHeight, viewport) * crop.zoom;
  const sw = viewport / scale;
  const sx = clamp(naturalWidth / 2 - crop.x / scale - sw / 2, 0, naturalWidth - sw);
  const sy = clamp(naturalHeight / 2 - crop.y / scale - sw / 2, 0, naturalHeight - sw);
  return { sx, sy, sw, sh: sw };
}

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image-load-failed"));
    };
    image.src = url;
  });
}

/**
 * Renders the 1:1 crop of the given image file into a square JPEG blob of
 * `outSize` pixels — the file that gets uploaded as the profile picture.
 */
export async function createCroppedImage(
  file: Blob,
  crop: CropState,
  viewport = 320,
  outSize = 512,
): Promise<Blob> {
  const image = await loadImage(file);
  const rect = cropSourceRect(
    crop,
    image.naturalWidth || image.width,
    image.naturalHeight || image.height,
    viewport,
  );

  const canvas = document.createElement("canvas");
  canvas.width = outSize;
  canvas.height = outSize;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas-unavailable");
  context.drawImage(
    image,
    rect.sx,
    rect.sy,
    rect.sw,
    rect.sh,
    0,
    0,
    outSize,
    outSize,
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("crop-failed"))),
      "image/jpeg",
      0.92,
    );
  });
}
