import { ProjectCard } from '../components/ProjectCard';
import { SectionHeading } from '../components/SectionHeading';

export function Projects() {
  return (
    <section id="projects">
      <div className="wrap">
        <span className="tag mono rv">Featured projects</span>
        <SectionHeading text="Two things I’ve built." />
        <ProjectCard
          id="tpo-connect"
          variant="a"
          category="College TPO management platform"
          title="TPO Connect"
          description="A platform to bring Training and Placement Office work into one place, replacing coordination scattered across WhatsApp groups and spreadsheets. It covers committee and role management, tasks and assignments, events, announcements, notifications, notes, file uploads and role-based access."
          note="Started with vanilla JavaScript + Supabase; a React + FastAPI migration is in progress. Features are at different stages, and not everything listed is fully deployed."
          stack={['JavaScript', 'Supabase', 'React', 'FastAPI']}
          url="https://tpo-connect.vercel.app"
          ctaLabel="Visit tpo-connect.vercel.app ↗"
          domain="tpo-connect.vercel.app"
          imageSrc="/assets/project-images/tpo-connect.jpg"
          imageAlt="TPO Connect dashboard screenshot"
        />
        <ProjectCard
          id="rmos"
          variant="b"
          category="RAILWAY OPERATIONS PLATFORM"
          title="RMOS"
          description="RMOS (Railway Maintenance & Operations System) is an intelligent platform designed to streamline railway infrastructure maintenance, operational planning, and coordination. It aims to centralize operational data, simplify maintenance workflows, and improve visibility across railway assets and activities.

The platform incorporates safety validation, maintenance prioritization, scheduling conflict detection, and data-driven insights to support better operational decision-making. Its goal is to make railway maintenance more efficient, structured, and reliable through a modern digital approach."
          stack={['Java', 'Spring Boot', 'React', 'Vite']}
          url="https://rmos.teamparadox.workers.dev"
          ctaLabel="Visit rmos.teamparadox.workers.dev ↗"
          domain="rmos.teamparadox.workers.dev"
          imageSrc="/assets/project-images/rmos.jpg"
          imageAlt="RMOS block planner screenshot"
        />
      </div>
    </section>
  );
}
