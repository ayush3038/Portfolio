import { SectionHeading } from '../components/SectionHeading';

export function Leadership() {
  return (
    <section id="leadership">
      <div className="wrap">
        <span className="tag mono rv">Leadership &amp; experience</span>
        <SectionHeading text="Beyond the classroom." />
        <div className="ld rv l">
          <div className="n">01</div>
          <div>
            <span className="mono">Since September 2026</span>
            <h3>TPO Coordinator</h3>
            <p>
              <b>VPPCOE, Mumbai.</b> Coordinating technical and placement-related
              activities and contributing to internal college initiatives. I also
              started working under the Training team in July 2026.
            </p>
          </div>
        </div>
        <div className="ld rv r">
          <div className="n">02</div>
          <div>
            <span className="mono">Organising team</span>
            <h3>QUASAR 5.0</h3>
            <p>
              <b>Problem Statement Co-head, PS02.</b> QUASAR 5.0 is an
              international 36-hour hackathon held at VPPCOE. I help organise and
              coordinate the PS02 problem statement and its activities.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
