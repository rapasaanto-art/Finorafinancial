const { createClient } = require('@supabase/supabase-js')
const { config } = require('../config/env')

if (!config.supabase.url || !config.supabase.service_key) {
  throw new Error('Supabase credentials missing. Check SUPABASE_URL and SUPABASE_SERVICE_KEY in .env')
}

const supabase = createClient(config.supabase.url, config.supabase.service_key, {
  auth: { autoRefreshToken: false, persistSession: false },
  db: { schema: 'public' },
})

supabase
  .from('users')
  .select('id', { count: 'exact', head: true })
  .then(({ error }) => {
    if (error) console.warn('⚠️  Supabase connection warning:', error.message)
    else console.log('✅ Supabase connected')
  })

module.exports = supabase
