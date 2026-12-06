import { SectionHeading } from '../components/SectionHeading';

export function Education() {
  return (
    <section id="education">
      <div className="wrap">
        <span className="tag mono rv">Education &amp; certification</span>
        <SectionHeading text="Always learning." />
        <div className="eg">
          <div className="eb x rv l">
            <span className="tag mono">In progress</span>
            <h3>B.E. Computer Engineering</h3>
            <p>
              Vasantdada Patil Pratishthan’s College of Engineering and Visual
              Arts (VPPCOE), Sion, Mumbai. University of Mumbai.
            </p>
            <b>Second Year (SE), Semester III</b>
          </div>
          <div className="eb y rv r">
            <span className="tag mono">Completed</span>
            <h3>Python Full Stack Development</h3>
            <p>Certification course · Keerti G-Tec Jainx Education</p>
            <p>The course covered:</p>
            <ul>
              <li>C and C++</li>
              <li>Python</li>
              <li>HTML, CSS and JavaScript</li>
              <li>MySQL</li>
              <li>Django</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
