'use client'

import { useSupabase } from './useSupabase'
import { useSession } from './useSession'
import { useEffect, useState } from 'react'
import type { Company, UserProfile } from '@/types/database'

export function useCompany() {
  const { supabase } = useSupabase()
  const { user } = useSession()
  const [company, setCompany] = useState<Company | null>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setCompany(null)
      setUserProfile(null)
      setLoading(false)
      return
    }

    async function fetchCompanyData() {
      try {
        // Get user profile
        const { data: profile, error: profileError } = await supabase
          .from('users_profiles')
          .select('*')
          .eq('user_id', user.id)
          .single()

        if (profileError) throw profileError

        setUserProfile(profile)

        // Get company data
        const { data: companyData, error: companyError } = await supabase
          .from('companies')
          .select('*')
          .eq('id', profile.company_id)
          .single()

        if (companyError) throw companyError

        setCompany(companyData)
      } catch (error) {
        console.error('Error fetching company data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCompanyData()
  }, [user, supabase])

  return { company, userProfile, loading }
}


