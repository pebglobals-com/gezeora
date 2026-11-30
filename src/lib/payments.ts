const publicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY as string | undefined

interface PaystackPop {
  setup: (options: Record<string, unknown>) => { open: () => void }
}

declare global {
  interface Window {
    PaystackPop?: PaystackPop
  }
}

export function cardPaymentsEnabled(): boolean {
  return Boolean(publicKey)
}

export function initializeCardPayment(options: {
  email: string
  amountNaira: number
  reference: string
  onSuccess: (reference: string) => void
  onClose?: () => void
}): boolean {
  if (!publicKey) return false

  const open = () => {
    const handler = window.PaystackPop?.setup({
      key: publicKey,
      email: options.email,
      amount: Math.round(options.amountNaira * 100),
      ref: options.reference,
      currency: 'NGN',
      callback: (response: { reference?: string }) => {
        options.onSuccess(response.reference ?? options.reference)
      },
      onClose: options.onClose,
    })
    handler?.open()
  }

  if (window.PaystackPop) {
    open()
    return true
  }

  const script = document.createElement('script')
  script.src = 'https://js.paystack.co/v1/inline.js'
  script.async = true
  script.onload = open
  document.head.appendChild(script)
  return true
}

export async function verifyPayment(reference: string): Promise<boolean> {
  const response = await fetch('/api/paystack/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reference }),
  })
  if (!response.ok) throw new Error('Verification failed')
  const result = (await response.json()) as { paid?: boolean }
  return result.paid === true
}
