import { Tag, Section, PrimaryButton, SecondaryButton } from '@/components/site/Atoms'
import Credentials from '@/components/site/Credentials'
import SplitText from '@/components/motion/SplitText'
import Reveal from '@/components/motion/Reveal'
import Ticker from '@/components/motion/Ticker'
import { education, experience, profile } from '@/lib/content'
import './resume.css'

export default function ResumePage() {
  return (
    <div className="theme-page theme-resume">
      <div className="theme-content space-y-16 md:space-y-20">
        <header className="folio-page-heading">
          <SplitText as="h1" trigger="load">Résumé</SplitText>
          <p className="resume-lede rise-load">
            Data and AI engineer. I build pipelines, data stores and the services that
            analytics and AI products run on.
          </p>

          <div className="resume-actions rise-load">
            <PrimaryButton href={profile.resumeUrl} external>
              Download PDF
            </PrimaryButton>
            <SecondaryButton href="https://linkedin.com/in/sagardas08" external>
              LinkedIn
            </SecondaryButton>
            <SecondaryButton href="mailto:sagardas.work@gmail.com">Email me</SecondaryButton>
          </div>
        </header>

        <nav className="resume-nav" aria-label="Résumé sections">
          <span>Jump to</span>
          <a href="#credentials">Credentials</a>
          <a href="#experience">Experience</a>
          <a href="#education">Education</a>
        </nav>

        <div className="resume-sections">
          <Section id="credentials">
            <SplitText className="resume-section-title">Credentials</SplitText>
            <Credentials />
          </Section>
          <Section id="experience">
            <SplitText className="resume-section-title">Experience</SplitText>
            <Reveal as="ol" className="resume-list" stagger amount={0.05}>
              {experience.map((exp) => (
                <li key={exp.id} className="resume-experience" data-reveal-item>
                  <p className="resume-entry-meta">
                    <span>{exp.duration}</span>
                    {exp.location && <span>{exp.location}</span>}
                  </p>
                  <div className="resume-entry-main">
                  <h3 className="resume-entry-title">
                    {exp.position} <span className="resume-employer">at {exp.company}</span>
                  </h3>

                  <p className="resume-entry-summary">{exp.summary}</p>

                  {exp.metrics && exp.metrics.length > 0 && (
                    <ul className="resume-metrics">
                      {exp.metrics.map((metric) => (
                        <li key={metric.caption}>
                          <span className="resume-metric-value num"><Ticker value={metric.value} /></span>{' '}
                          <span>{metric.caption}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <ul className="resume-details">
                    {exp.achievements.map((achievement) => (
                      <li key={achievement}>{achievement}</li>
                    ))}
                  </ul>

                  <ul className="resume-technologies" aria-label="Tools">
                    {exp.technologies.map((technology) => (
                      <li key={technology}><Tag>{technology}</Tag></li>
                    ))}
                  </ul>
                  </div>
                </li>
              ))}
            </Reveal>
          </Section>

          <Section id="education">
            <SplitText className="resume-section-title">Education</SplitText>
            <Reveal as="ol" className="resume-list" stagger amount={0.05}>
              {education.map((ed) => (
                <li key={ed.id} className="resume-experience resume-education" data-reveal-item>
                  <p className="resume-entry-meta">
                    <span>{ed.duration}</span>
                    <span>{ed.location}</span>
                  </p>
                  <div className="resume-entry-main">
                  <h3 className="resume-entry-title">
                    {ed.degree} <span className="resume-employer">at {ed.institution}</span>
                  </h3>
                  {ed.focus && <p className="resume-entry-summary">{ed.focus}</p>}
                  {ed.highlights && ed.highlights.length > 0 && (
                    <ul className="resume-details">
                      {ed.highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                  )}
                  </div>
                </li>
              ))}
            </Reveal>
          </Section>
        </div>
      </div>
    </div>
  )
}
