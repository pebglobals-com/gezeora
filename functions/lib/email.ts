export interface MailMessage {
  to: string | string[]
  subject: string
  text: string
  from?: string
  replyTo?: string
}

export interface EmailProvider {
  send(message: MailMessage): Promise<void>
}

export function parseRecipients(...values: Array<string | undefined>): string[] {
  const recipients: string[] = []
  for (const value of values) {
    if (!value) continue
    for (const part of value.split(',')) {
      const address = part.trim()
      if (address && !recipients.includes(address)) recipients.push(address)
    }
  }
  return recipients
}

class ResendProvider implements EmailProvider {
  constructor(
    private apiKey: string,
    private defaultFrom?: string,
  ) {}

  async send(message: MailMessage): Promise<void> {
    const from = message.from ?? this.defaultFrom
    if (!from) throw new Error('EMAIL_FROM is not configured')
    const to = Array.isArray(message.to) ? message.to : [message.to]
    if (to.length === 0) throw new Error('No notification recipients configured')

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to,
        subject: message.subject,
        text: message.text,
        ...(message.replyTo ? { reply_to: message.replyTo } : {}),
      }),
    })
    if (!response.ok) throw new Error('Email provider rejected the message')
  }
}

export function getEmailProvider(apiKey?: string, from?: string): EmailProvider | null {
  return apiKey ? new ResendProvider(apiKey, from) : null
}
