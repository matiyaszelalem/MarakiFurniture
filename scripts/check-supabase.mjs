import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!url || !key) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY')
  process.exit(2)
}

const supabase = createClient(url, key)

async function check() {
  try {
    const res = await supabase.auth.getSession()
    console.log('auth.getSession response status: OK')
    console.log('result:', res)
    process.exit(0)
  } catch (err) {
    console.error('Error connecting to Supabase:', err)
    process.exit(1)
  }
}

check()
