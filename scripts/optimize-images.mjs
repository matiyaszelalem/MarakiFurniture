#!/usr/bin/env node
import { createClient } from '@supabase/supabase-js'
import sharp from 'sharp'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE env vars (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY)
const bucket = 'product-images'

async function listAll(prefix = '') {
  let all = []
  let page = 0
  while (true) {
    const { data, error } = await supabase.storage.from(bucket).list(prefix, { limit: 100, offset: page * 100 })
    if (error) throw error
    if (!data || data.length === 0) break
    all = all.concat(data.filter((f) => f.name && !f.name.startsWith('optimized/')))
    page++
  }
  return all
}

async function optimizeOne(file) {
  console.log('Processing', file.name)
  const { data, error } = await supabase.storage.from(bucket).download(file.name)
  if (error || !data) {
    console.error('Download failed for', file.name, error)
    return
  }

  let buffer
  if (typeof data.arrayBuffer === 'function') {
    buffer = Buffer.from(await data.arrayBuffer())
  } else if (Buffer.isBuffer(data)) {
    buffer = data
  } else {
    buffer = Buffer.from(await data.text())
  }

  const img = sharp(buffer)
  const metadata = await img.metadata()
  const out = await img.resize({ width: Math.min(1600, metadata.width || 1600), withoutEnlargement: true }).webp({ quality: 80 }).toBuffer()
  const optimizedPath = `optimized/${file.name.replace(/\//g, '_')}.webp`
  const upload = await supabase.storage.from(bucket).upload(optimizedPath, out, { contentType: 'image/webp', upsert: true })
  if (upload.error) console.error('Upload failed for', optimizedPath, upload.error)
  else console.log('Uploaded', optimizedPath)
}

;(async () => {
  try {
    const files = await listAll()
    for (const f of files) {
      await optimizeOne(f)
    }
    console.log('Done')
  } catch (e) {
    console.error(e)
  }
})()
