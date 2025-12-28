import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://hbgogvxwyzeunzhiyaiq.supabase.co'
const supabaseAnonKey = 'sb_publishable_3bQXQMIYu9Ka-cxes-0Iqw_Fqr3LxhF'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
