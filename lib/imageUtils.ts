export async function compressImageFile(
  file: File,
  maxWidth = 1600,
  maxHeight = 1600,
  quality = 0.8
): Promise<File> {
  const imageBitmap = await createImageBitmap(file)
  let { width, height } = imageBitmap

  const ratio = Math.min(1, maxWidth / width, maxHeight / height)
  const targetWidth = Math.round(width * ratio)
  const targetHeight = Math.round(height * ratio)

  const canvas = typeof OffscreenCanvas !== 'undefined'
    ? (new OffscreenCanvas(targetWidth, targetHeight) as any)
    : (document.createElement('canvas') as HTMLCanvasElement)

  canvas.width = targetWidth
  canvas.height = targetHeight

  const ctx = (canvas as any).getContext('2d') as CanvasRenderingContext2D
  ctx.drawImage(imageBitmap, 0, 0, targetWidth, targetHeight)

  // Decide output type: prefer jpeg for photos to save space. Preserve PNG
  // only if it contains transparency.
  let outputType = 'image/jpeg'

  // If original was PNG, check for transparency on a lightweight sample.
  if (file.type === 'image/png') {
    try {
      const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight).data
      // Sample every 10th pixel to keep it cheap
      let hasAlpha = false
      for (let i = 3; i < imageData.length; i += 40) {
        if (imageData[i] < 255) {
          hasAlpha = true
          break
        }
      }
      if (hasAlpha) outputType = 'image/png'
    } catch (e) {
      // if getImageData is unavailable, fall back to JPEG
      outputType = 'image/jpeg'
    }
  }

  const blob: Blob | null = await new Promise((resolve) => {
    ;(canvas as any).convertToBlob
      ? (canvas as any).convertToBlob({ type: outputType, quality })
          .then(resolve)
          .catch(() => resolve(null))
      : (canvas as HTMLCanvasElement).toBlob((b) => resolve(b), outputType, quality)
  })

  if (!blob) throw new Error('Image compression failed')

  const ext = outputType === 'image/png' ? 'png' : 'jpg'
  const newName = file.name.replace(/\.[^/.]+$/, '') + `.${ext}`
  return new File([blob], newName, { type: outputType })
}
