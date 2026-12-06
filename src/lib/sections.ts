export interface SectionMeta {
  id: 'hero' | 'about' | 'skills' | 'projects' | 'leadership' | 'education' | 'contact';
  navLabel: string;
  sectionName: string;
}

export const PORTFOLIO_SECTIONS: SectionMeta[] = [
  { id: 'hero', navLabel: 'Intro', sectionName: 'Hero' },
  { id: 'about', navLabel: 'About', sectionName: 'About' },
  { id: 'skills', navLabel: 'Skills', sectionName: 'Skills' },
  { id: 'projects', navLabel: 'Projects', sectionName: 'Projects' },
  { id: 'leadership', navLabel: 'Leadership', sectionName: 'Leadership' },
  { id: 'education', navLabel: 'Education', sectionName: 'Education' },
  { id: 'contact', navLabel: 'Contact', sectionName: 'Contact' },
];
