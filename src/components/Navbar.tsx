import { useEffect, useRef, useState } from 'react';
import { PORTFOLIO_SECTIONS } from '../lib/sections';

interface NavbarProps {
  activeSectionIndex: number;
}

export function Navbar({ activeSectionIndex }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleToggle = () => {
    setMenuOpen((prev) => !prev);
  };

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <nav id="nav" ref={navRef} className={menuOpen ? 'open' : undefined}>
      <a
        className="lg"
        href="#hero"
        data-cursor="TOP ↑"
        data-analytics-id="nav-brand-logo"
        data-ph-capture-attribute-analytics-id="nav-brand-logo"
        data-ph-capture-attribute-section="navbar"
      >
        AS✦
      </a>
      <button
        id="mb"
        type="button"
        aria-expanded={menuOpen}
        onClick={handleToggle}
        data-analytics-id="nav-mobile-menu-toggle"
        data-ph-capture-attribute-analytics-id="nav-mobile-menu-toggle"
        data-ph-capture-attribute-section="navbar"
      >
        Menu
      </button>
      <ul>
        {PORTFOLIO_SECTIONS.map((item, idx) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={idx === activeSectionIndex ? 'on' : undefined}
              onClick={handleLinkClick}
              data-analytics-id={`nav-link-${item.id}`}
              data-ph-capture-attribute-analytics-id={`nav-link-${item.id}`}
              data-ph-capture-attribute-section="navbar"
              data-ph-capture-attribute-target-section={item.id}
            >
              {item.navLabel}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
