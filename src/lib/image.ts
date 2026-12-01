"use client";

/** Draws an image file onto a canvas no larger than `max` pixels on its longest side. */
async function toCanvas(file: Blob, max: number): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

/** Resized JPEG as a data URL, for sending to the coach. */
export async function resizeToDataUrl(file: Blob, max = 1024): Promise<string> {
  return (await toCanvas(file, max)).toDataURL("image/jpeg", 0.85);
}

/** Resized JPEG as a Blob, for storing on the device. */
export async function resizeToBlob(file: Blob, max = 1440): Promise<Blob> {
  const canvas = await toCanvas(file, max);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't encode photo"))), "image/jpeg", 0.88),
  );
}
