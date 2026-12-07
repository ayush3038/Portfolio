import { Marquee } from '../components/Marquee';

export function Contact() {
  return (
    <section id="contact">
      <Marquee
        direction={-1}
        className="big"
        ariaHidden
        style={{ width: '110%', margin: '0 -5%' }}
      >
        <span>LET’S BUILD</span>
        <span className="o">SOMETHING</span>
        <span>LET’S BUILD</span>
        <span className="o">SOMETHING</span>
      </Marquee>
      <p className="rv" style={{ marginTop: 30 }}>
        Open to conversations about projects, learning opportunities and
        technical events.
      </p>
      <a
        className="mail rv"
        href="mailto:ayushsingh13042008@gmail.com"
        data-cursor="MAIL ↗"
        data-analytics-id="contact-email-primary"
        data-ph-capture-attribute-analytics-id="contact-email-primary"
        data-ph-capture-attribute-section="contact"
        data-ph-capture-attribute-channel="email"
      >
        ayushsingh13042008@gmail.com
      </a>
      <div className="lk rv">
        <a
          className="b p"
          href="https://github.com/ayush3038"
          target="_blank"
          rel="noopener"
          data-cursor="CODE ↗"
          data-analytics-id="contact-github-link"
          data-ph-capture-attribute-analytics-id="contact-github-link"
          data-ph-capture-attribute-section="contact"
          data-ph-capture-attribute-channel="github"
        >
          GitHub ↗
        </a>
        <a
          className="b"
          href="https://www.linkedin.com/in/ayush-singh-169a6937b"
          target="_blank"
          rel="noopener"
          data-cursor="IN ↗"
          data-analytics-id="contact-linkedin-link"
          data-ph-capture-attribute-analytics-id="contact-linkedin-link"
          data-ph-capture-attribute-section="contact"
          data-ph-capture-attribute-channel="linkedin"
        >
          LinkedIn ↗
        </a>
        <a
          className="b"
          href="mailto:ayushsingh13042008@gmail.com"
          data-cursor="MAIL ↗"
          data-analytics-id="contact-email-button"
          data-ph-capture-attribute-analytics-id="contact-email-button"
          data-ph-capture-attribute-section="contact"
          data-ph-capture-attribute-channel="email"
        >
          Email ↗
        </a>
      </div>
    </section>
  );
}
