import type { Project } from '@domain/portfolio/portfolio.models';

export const PROJECTS: readonly Project[] = [
  {
    id: 'ide-portfolio',
    name: 'Portfolio IDE',
    summary:
      'This website: a portfolio that behaves like a code editor, with a working terminal, command palette, themes and a virtual file system.',
    company: 'Personal project',
    role: 'Design and development',
    period: { start: '2026-11' },
    technologies: ['angular', 'typescript', 'rxjs', 'css', 'docker', 'figma'],
    highlights: ['Prerendered, zoneless Angular 22', 'Framework-free domain layer', 'Installable PWA'],
  },
  {
    id: 'bbh-banking-front-end',
    name: 'Front-end lead in banking',
    summary:
      'Driving Angular development across finance-focused projects, delivering codebase enhancements, architecture changes and framework upgrades for business-critical applications.',
    company: 'Brown Brothers Harriman',
    role: 'Senior Full Stack Engineer',
    period: { start: '2024' },
    technologies: ['angular', 'typescript', 'micro-frontends', 'docker', 'aws', 'figma', 'ui-ux'],
    highlights: [
      "Lead a front-end team of three engineers as the team's Angular expert",
      'Migrated a full financial application from AngularJS to Angular 22, built on Signals and computed state, with a micro-frontend architecture',
      'Led the upgrade of Angular applications from versions 7 to 11',
      'Own improvements end to end: requirements, documentation, Figma mockups and code',
      'Containerize and deploy applications with Docker and AWS',
    ],
  },
  {
    id: 'luxoft-capital-group',
    name: 'Data management platform for Capital Group',
    summary:
      'An Angular data management platform for Capital Group, a global investment management firm, replacing spreadsheets with reusable, configurable tables to view and edit data, and permission levels per role.',
    company: 'Luxoft',
    role: 'Senior Front-end Engineer',
    period: { start: '2022', end: '2023' },
    technologies: ['angular', 'typescript', 'rxjs', 'ngrx', 'react', 'micro-frontends', 'ui-ux'],
    highlights: [
      'Built a micro-frontend architecture that runs more than one kind of app in the same structure',
      'Managed application state and data flow with NgRx and RxJS',
      'Developed React and React Native applications alongside the Angular front end',
      'Implemented role-based permissions by user level',
      'Designed and presented prototypes focused on user experience',
    ],
  },
  {
    id: 'emergn-qts-data-centers',
    name: 'Operations tools for QTS Data Centers',
    summary:
      'Tools for the daily operations of QTS Data Centers, an international large-scale company: security and access control, platform user management, and data display and export, across a micro-frontend environment.',
    company: 'Emergn',
    role: 'Senior Front-end Engineer',
    period: { start: '2022', end: '2023' },
    technologies: ['angular', 'typescript', 'ngrx', 'primeng', 'react', 'java', 'micro-frontends', 'figma', 'ui-ux'],
    highlights: [
      'Managed a micro-frontend platform with Angular micro-apps and a Java root application',
      'Built reusable Angular components for an internal PrimeNG-based UI library, also exported for third-party use',
      'Refactored legacy Angular code and introduced NgRx for state management',
      'Built and deployed applications with Java, Maven and Tomcat',
      'Designed prototypes in Figma and kept the brand consistent',
    ],
  },
  {
    id: 'avenue-code-gym-network',
    name: 'Website and management app for a US gym network',
    summary:
      'Maintained and improved the public website and the internal management web app of a network of gyms in the United States.',
    company: 'Avenue Code',
    role: 'Senior Front-end Developer',
    period: { start: '2021', end: '2021' },
    technologies: ['angular', 'typescript', 'ngrx'],
    highlights: [
      'Integrated WordPress with the database and the Angular app, so non-technical staff could update the website without the development team',
      'Organized the Angular app state with NgRx and controlled permission levels',
      'Coordinated deploys across environments to keep co-dependent apps in sync',
    ],
  },
  {
    id: 'galeria-page-marketplace',
    name: 'Galeria Pagé online marketplace',
    summary:
      'Main front-end developer bootstrapping a new online marketplace in React with back-end developers and designers, from a brand-new idea to production.',
    company: 'Galeria Pagé Marketplace',
    role: 'Mid-level Front-end Developer',
    period: { start: '2019', end: '2020' },
    technologies: ['react', 'javascript'],
    highlights: [
      "Built the React structure for the marketplace and the seller's management tool",
      'Shaped marketplace features together with managers and other developers',
      'Took the project to production and kept improving it as the first sales came in',
    ],
  },
  {
    id: 'credgroup-telemarketing-platform',
    name: 'Telemarketing operations platform',
    summary:
      'An AngularJS platform for telemarketing operations, integrating third-party calling systems and internal management tools.',
    company: 'CredGroup',
    role: 'Mid-level Front-end Developer',
    period: { start: '2018', end: '2019' },
    technologies: ['angularjs', 'javascript', 'ui-ux'],
    highlights: [
      'Improved the user experience',
      'Integrated virtual calling tools and redirected calls between systems',
      'Designed prototypes for new projects in the company',
    ],
  },
  {
    id: 'hystalo-automotive-ecommerce',
    name: 'E-commerce pages for automotive parts brands',
    summary:
      'Personalized e-commerce pages for clients in the automotive parts market: designing brands, posters and web pages, then coding them into fully functional stores.',
    company: 'Hystalo',
    role: 'Web Designer and Junior Front-end Developer',
    period: { start: '2017', end: '2018' },
    technologies: ['html', 'css', 'javascript', 'ui-ux'],
    highlights: [
      'Created designs for campaigns and new companies',
      'Adapted an existing codebase to the visual identity of different established businesses',
    ],
  },
];
