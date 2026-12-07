import type { CSSProperties } from 'react';

const HERO_LINES = ['AYUSH', 'ANIL', 'SINGH'];

export function Hero() {
  let letterIndex = 0;

  return (
    <section id="hero">
      <div className="wrap hg">
        <div>
          <h1 id="nm" aria-label="Ayush Anil Singh">
            {HERO_LINES.map((line) => (
              <span className="ln" key={line}>
                {[...line].map((char) => {
                  const delay = `${200 + 60 * letterIndex++}ms`;
                  return (
                    <i key={delay} style={{ '--d': delay } as CSSProperties}>
                      {char}
                    </i>
                  );
                })}
              </span>
            ))}
          </h1>
          <div className="st">
            <span>FULL-STACK DEVELOPER</span>
            <span>COMPUTER ENGINEERING STUDENT</span>
            <span>TPO COORDINATOR</span>
          </div>
          <p className="head">
            Building digital experiences through code, creativity and engineering.
          </p>
          <p>
            I’m a Computer Engineering student and aspiring full-stack developer
            who enjoys turning ideas into practical digital products. From
            building software platforms to coordinating technical initiatives, I
            love learning, creating and taking ideas forward.
          </p>
          <div className="btns">
            <a
              className="b p"
              href="#projects"
              data-cursor="WORK ↓"
              data-analytics-id="hero-explore-projects"
              data-ph-capture-attribute-analytics-id="hero-explore-projects"
              data-ph-capture-attribute-section="hero"
              data-ph-capture-attribute-role="primary-cta"
            >
              Explore projects ↓
            </a>
            <a
              className="b"
              href="#contact"
              data-cursor="SAY HI"
              data-analytics-id="hero-contact-me"
              data-ph-capture-attribute-analytics-id="hero-contact-me"
              data-ph-capture-attribute-section="hero"
              data-ph-capture-attribute-role="secondary-cta"
            >
              Contact me
            </a>
          </div>
        </div>
        <div className="pw" data-s=".06">
          <div className="ph" id="ph" data-cursor="AYUSH ✦">
            <img
              src="/assets/portrait.webp"
              alt="Portrait of Ayush Anil Singh"
              width={400}
              height={400}
            />
          </div>
          <svg className="rb" viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <path
                id="cp"
                d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"
              />
            </defs>
            <text>
              <textPath href="#cp" textLength="284">
                {'FULL-STACK DEVELOPER • TPO COORDINATOR • '}
              </textPath>
            </text>
          </svg>
        </div>
      </div>
      <div className="cue mono">Scroll ↓</div>
    </section>
  );
}
