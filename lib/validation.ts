// Kullanıcı girdilerinin doğrulaması.

export type CheckoutInput = { name: string; email: string }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateCheckout(body: any): { value: CheckoutInput; fieldErrors?: Record<string, string> } {
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const fieldErrors: Record<string, string> = {}

  if (!name) fieldErrors.name = 'Ad soyad zorunludur.'
  if (!email) fieldErrors.email = 'E-posta zorunludur.'
  else if (!EMAIL_PATTERN.test(email)) fieldErrors.email = 'Geçerli bir e-posta adresi girin.'

  return { value: { name, email }, fieldErrors: Object.keys(fieldErrors).length ? fieldErrors : undefined }
}
