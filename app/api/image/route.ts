import { createAdminClient } from '@/lib/supabase/admin'
import sharp from 'sharp'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const path = searchParams.get('path')
  const width = searchParams.get('w') ? parseInt(searchParams.get('w')!, 10) : undefined
  const height = searchParams.get('h') ? parseInt(searchParams.get('h')!, 10) : undefined
  const format = (searchParams.get('fm') || 'webp').toLowerCase()

  if (!path) {
    return NextResponse.json({ error: 'Missing path' }, { status: 400 })
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: 'Supabase environment variables not configured' }, { status: 500 })
  }

  const supabase = createAdminClient()
  const bucket = 'product-images'

  try {
    const { data, error: downloadError } = await supabase.storage.from(bucket).download(path)
    if (downloadError || !data) {
      return NextResponse.json({ error: 'Failed to download image' }, { status: 500 })
    }

    // Convert data to Buffer (handles Node readable stream, Blob, etc.)
    let buffer: Buffer
    if (typeof (data as any).arrayBuffer === 'function') {
      const ab = await (data as any).arrayBuffer()
      buffer = Buffer.from(ab)
    } else if (Buffer.isBuffer(data)) {
      buffer = data as unknown as Buffer
    } else if ((data as any).stream) {
      // Node stream
      const chunks: Buffer[] = []
      for await (const chunk of (data as any).stream()) chunks.push(Buffer.from(chunk))
      buffer = Buffer.concat(chunks)
    } else {
      buffer = Buffer.from(await data.text())
    }

    let transformer = sharp(buffer)
    if (width || height) transformer = transformer.resize(width, height, { withoutEnlargement: true })

    const outFormat = format === 'png' ? 'png' : format === 'jpg' || format === 'jpeg' ? 'jpeg' : 'webp'
    transformer = transformer.toFormat(outFormat as any, { quality: 80 })

    const output = await transformer.toBuffer()
    const contentType = outFormat === 'png' ? 'image/png' : outFormat === 'jpeg' ? 'image/jpeg' : 'image/webp'

    // Upload optimized variant back to storage under optimized/
    const optimizedPath = `optimized/${path.replace(/\//g, '_')}-${width || ''}x${height || ''}.${outFormat}`
    try {
      await supabase.storage.from(bucket).upload(optimizedPath, output, {
        contentType,
        upsert: true,
        cacheControl: 'public, max-age=31536000, immutable',
      } as any)
    } catch (e) {
      // ignore upload errors, still return the processed image
    }

    return new NextResponse(new Uint8Array(output), {
      status: 200,
      headers: { 'Content-Type': contentType, 'Cache-Control': 'public, max-age=31536000, immutable' },
    })
  } catch (err) {
    return NextResponse.json({ error: 'Image processing failed' }, { status: 500 })
  }
}
