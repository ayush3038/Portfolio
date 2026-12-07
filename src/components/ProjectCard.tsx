interface ProjectCardProps {
  id: string;
  variant: 'a' | 'b';
  category: string;
  title: string;
  description: string;
  note?: string;
  stack: string[];
  url: string;
  ctaLabel: string;
  domain: string;
  imageSrc: string;
  imageAlt: string;
}

export function ProjectCard({
  id,
  variant,
  category,
  title,
  description,
  note,
  stack,
  url,
  ctaLabel,
  domain,
  imageSrc,
  imageAlt,
}: ProjectCardProps) {
  return (
    <article className={`pj ${variant}`}>
      <div>
        <span className="tag mono">{category}</span>
        <h3>{title}</h3>
        <p>{description}</p>
        {note ? <p className="note">{note}</p> : null}
        <div className="stk">
          {stack.map((tech) => (
            <em key={tech}>{tech}</em>
          ))}
        </div>
        <a
          className="b"
          href={url}
          target="_blank"
          rel="noopener"
          data-cursor="LIVE ↗"
          data-analytics-id={`project-${id}-link`}
          data-ph-capture-attribute-analytics-id={`project-${id}-link`}
          data-ph-capture-attribute-section="projects"
          data-ph-capture-attribute-project={id}
        >
          {ctaLabel}
        </a>
      </div>
      <div className="vz" aria-hidden="true" data-cursor="PREVIEW">
        <div className="bar">
          <i />
          <i />
          <i />
          <span>{domain}</span>
        </div>
        <img src={imageSrc} alt={imageAlt} loading="lazy" />
      </div>
    </article>
  );
}
