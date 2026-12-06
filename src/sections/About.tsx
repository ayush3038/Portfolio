import { SectionHeading } from '../components/SectionHeading';

export function About() {
  return (
    <section id="about">
      <div className="wrap">
        <span className="tag mono rv">About</span>
        <SectionHeading text="Learning by building." />
        <p className="ab rv l">
          I like projects that fix a real <em>coordination problem</em>, and
          following an idea from the database to the screen.
        </p>
        <p className="rv r" style={{ marginTop: 26 }}>
          I’m a second-year Computer Engineering student at VPPCOE, Mumbai.
          Outside coursework I coordinate technical and placement activities at
          my college and help organise a 36-hour international hackathon.
        </p>
        <div className="fc rv">
          <div>
            <span className="mono">Focus</span>
            <b>Full-stack development</b>
          </div>
          <div>
            <span className="mono">Studying</span>
            <b>B.E. Computer Eng. · SE Sem III</b>
          </div>
          <div>
            <span className="mono">Learning</span>
            <b>Java</b>
          </div>
          <div>
            <span className="mono">Based in</span>
            <b>Mumbai, India</b>
          </div>
        </div>
      </div>
    </section>
  );
}
