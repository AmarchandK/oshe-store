export const rupees = (n) => '₹' + Number(n || 0).toLocaleString('en-IN')

// Seed images live in /public; uploaded ones are full URLs from Supabase Storage.
export const imageUrl = (src) => {
  if (!src) return import.meta.env.BASE_URL + 'brand/logo-512.jpg'
  if (/^https?:\/\//.test(src)) return src
  return import.meta.env.BASE_URL + src.replace(/^\//, '')
}

export const digits = (s) => String(s || '').replace(/[^0-9]/g, '')

export const waLink = (number, text) => {
  const n = digits(number)
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`
}

export const siteUrl = () => window.location.origin + window.location.pathname

export const productUrl = (code) => `${siteUrl()}#/saree/${encodeURIComponent(code)}`

export const STATES = ['Kerala', 'Tamil Nadu', 'Karnataka', 'Andhra Pradesh', 'Telangana', 'Maharashtra', 'Delhi', 'Goa', 'Gujarat', 'West Bengal', 'Rajasthan', 'Uttar Pradesh', 'Madhya Pradesh', 'Odisha', 'Punjab', 'Haryana', 'Bihar', 'Assam', 'Jharkhand', 'Chhattisgarh', 'Uttarakhand', 'Himachal Pradesh', 'Jammu and Kashmir', 'Puducherry', 'Other']
