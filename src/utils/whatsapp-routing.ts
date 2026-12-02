/**
 * WhatsApp routing utility untuk dynamic marketing attribution
 * Berdasarkan parameter ?ref= di URL
 */

export interface MarketingRouting {
  ilham: string
  rendi: string
  aldi: string
  tria: string
}

export const marketingWa: MarketingRouting = {
  ilham: '6282240900488',
  rendi: '6288905814308',
  aldi: '6285647011137',
  tria: '628892266275',
}

export const defaultWa = '628817117771'

/**
 * Get WhatsApp number berdasarkan referral code
 * @param ref - Referral code dari URL parameter
 * @returns WhatsApp number (dengan country code)
 */
export function getWhatsAppNumber(ref?: string | null): string {
  if (!ref) return defaultWa

  const refLower = ref.toLowerCase() as keyof MarketingRouting

  return marketingWa[refLower] || defaultWa
}

/**
 * Generate WhatsApp chat URL
 * @param number - WhatsApp number
 * @param message - Pre-filled message
 * @returns WhatsApp URL
 */
export function getWhatsAppUrl(number: string, message: string): string {
  const encodedMessage = encodeURIComponent(message)
  return `https://wa.me/${number}?text=${encodedMessage}`
}
