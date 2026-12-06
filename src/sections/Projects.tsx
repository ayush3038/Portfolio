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
          category="Full-stack application"
          title="RMOS"
          description="A full-stack application built with Java and Spring Boot on the backend and React with Vite on the frontend. It’s where I’m practising building both halves of an application and connecting them."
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
