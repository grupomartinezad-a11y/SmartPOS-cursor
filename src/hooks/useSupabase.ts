'use client'

import { createClient } from '@/lib/supabase-client'
import { useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

export function useSupabase() {
  const [supabase] = useState<SupabaseClient<Database>>(() => createClient())
  return { supabase }
}


