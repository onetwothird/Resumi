const MAX_EDGE = 512;

/** Shrinks a chosen photo in the browser so it fits in the saved resume. */
export async function photoToDataUrl(file: File): Promise<string> {
  if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) {
    throw new Error("Choose a JPG, PNG, WebP or GIF image.");
  }
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("That image couldn't be opened. Try another one.");
  });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't process images.");
  // JPEG has no transparency: paint white first so cut-outs don't turn black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}
