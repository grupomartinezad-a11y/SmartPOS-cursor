import { createClient } from './supabase-client'

export interface BcvApiResponse {
  source: string
  target: string
  rate: number
  timestamp: number
}

export async function fetchBcvRate(): Promise<number> {
  try {
    const response = await fetch(process.env.NEXT_PUBLIC_BCV_API_URL || 'https://api.exchangedyn.com/markets/quotes/usdves/bcv', {
      headers: {
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_BCV_API_KEY || ''}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(`BCV API error: ${response.status}`)
    }

    const data: BcvApiResponse = await response.json()
    return data.rate
  } catch (error) {
    console.error('Error fetching BCV rate:', error)
    // Fallback to manual rate if API fails
    return 35.50 // Manual fallback rate
  }
}

export async function getCurrentBcvRate(): Promise<number> {
  const supabase = createClient()
  
  // Check if we have a recent rate (within 10 minutes)
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString()
  
  const { data: recentRate } = await supabase
    .from('bcv_rates')
    .select('rate')
    .gte('fetched_at', tenMinutesAgo)
    .order('fetched_at', { ascending: false })
    .limit(1)
    .single()

  if (recentRate) {
    return recentRate.rate
  }

  // Fetch new rate from API
  const newRate = await fetchBcvRate()
  
  // Store the new rate
  await supabase
    .from('bcv_rates')
    .insert({
      fetched_at: new Date().toISOString(),
      rate: newRate
    })

  return newRate
}

export function toBs(usd: number, rate: number): number {
  return Math.round(usd * rate * 100) / 100 // Round to 2 decimal places
}

export function toUsd(bs: number, rate: number): number {
  return Math.round(bs / rate * 100) / 100 // Round to 2 decimal places
}

export function formatBs(amount: number): string {
  return new Intl.NumberFormat('es-VE', {
    style: 'currency',
    currency: 'VES',
    minimumFractionDigits: 2
  }).format(amount)
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(amount)
}


