import { Marquee } from '../components/Marquee';
import { SectionHeading } from '../components/SectionHeading';

const SKILL_ROWS: Array<{
  label: string;
  direction: 1 | -1;
  chipClass: string;
  items: string[];
}> = [
  {
    label: 'Programming',
    direction: 1,
    chipClass: 'ch g0',
    items: ['Python', 'JavaScript', 'TypeScript', 'C', 'C++'],
  },
  {
    label: 'Frontend',
    direction: -1,
    chipClass: 'ch g1',
    items: ['HTML', 'CSS', 'React', 'Tailwind CSS'],
  },
  {
    label: 'Backend & database',
    direction: 1,
    chipClass: 'ch g2',
    items: ['Python / Django', 'Supabase', 'SQL', 'MySQL', 'PostgreSQL'],
  },
  {
    label: 'Tools',
    direction: -1,
    chipClass: 'ch g3',
    items: ['Git', 'GitHub', 'Docker', 'Visual Studio Code'],
  },
];

export function Skills() {
  return (
    <section id="skills">
      <div className="wrap" style={{ maxWidth: 'none' }}>
        <span className="tag mono rv">Technical skills</span>
        <SectionHeading text="The toolkit." />
        {SKILL_ROWS.map((row) => (
          <div className="sr" key={row.label}>
            <span className="mono">{row.label}</span>
            <Marquee direction={row.direction}>
              {row.items.map((item) => (
                <span className={row.chipClass} key={item}>
                  {item}
                </span>
              ))}
            </Marquee>
          </div>
        ))}
        <span className="lrn mono rv">
          Currently learning → Java
        </span>
      </div>
    </section>
  );
}
