export interface MailMessage {
  to: string
  subject: string
  text: string
}

export interface EmailProvider {
  send(message: MailMessage): Promise<void>
}

class ResendProvider implements EmailProvider {
  constructor(private apiKey: string) {}

  async send(message: MailMessage): Promise<void> {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Gezeora Website <onboarding@resend.dev>',
        to: [message.to],
        subject: message.subject,
        text: message.text,
      }),
    })
    if (!response.ok) throw new Error('Email provider rejected the message')
  }
}

export function getEmailProvider(apiKey?: string): EmailProvider | null {
  return apiKey ? new ResendProvider(apiKey) : null
}
