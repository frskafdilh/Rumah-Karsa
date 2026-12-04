import { createClient } from '@supabase/supabase-js'

const urlSupabase = import.meta.env.VITE_SUPABASE_URL
const kunciAnon = import.meta.env.VITE_SUPABASE_ANON_KEY

let klienSupabase = null

if (urlSupabase && kunciAnon && urlSupabase.startsWith('http') && kunciAnon.length > 20) {
  klienSupabase = createClient(urlSupabase, kunciAnon)
  console.log('Supabase berhasil terhubung')
} else {
  console.warn('Supabase belum siap. Cek file .env di folder frontend/')
}

export { klienSupabase }
export default klienSupabase