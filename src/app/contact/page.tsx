import type { Metadata } from 'next'
import { PageHeader } from '@/components/site/Atoms'
import { contactLinks } from '@/lib/content'
import './contact.css'

export const metadata: Metadata = {
  title: 'Contact Sagar Das',
  description: 'Email, LinkedIn and GitHub for Sagar Das, and the kinds of data and AI work he can usually help with.',
}

const helpfulAreas = [
  'Building data platforms: ingestion, lakehouses, semantic layers and governance',
  'AI agent systems: retrieval, evaluation, memory and tool contracts',
  'Moving older data stacks to GCP, AWS or Iceberg',
  'Short architecture reviews, with written notes afterwards',
]

export default function ContactPage() {
  return (
    <div className="theme-page theme-contact">
      <div className="theme-content contact-page">
        <PageHeader
          title="Contact"
          lede="I’m open to full-time roles, consulting and collaborations, or just talking through a problem. Email is the best way to reach me, and I try to reply within a working day."
        />

        <section aria-labelledby="channels">
          <h2 id="channels" className="visually-hidden">Ways to reach me</h2>
          <ul className="contact-channels">
            {contactLinks.map((link) => (
              <li key={link.id}>
                <a
                  href={link.href}
                  target={link.id === 'email' ? undefined : '_blank'}
                  rel={link.id === 'email' ? undefined : 'noopener noreferrer'}
                  className="contact-channel"
                >
                  <span className="contact-label">{link.label}</span>
                  <span className="contact-address">{link.display}</span>
                  {link.id !== 'email' && <span className="visually-hidden"> (opens in a new tab)</span>}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="contact-help" aria-labelledby="help">
          <h2 id="help">What I can help with</h2>
          <div>
            <ul className="contact-areas">
              {helpfulAreas.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="contact-aside">
              If your problem isn’t on the list, write anyway. If I can’t help, I may know
              someone who can.
            </p>
            <p className="contact-close">
              A couple of lines about what you’re working on is enough to start.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
