import type { Profile } from '@domain/portfolio/portfolio.models';

export const PROFILE: Profile = {
  name: 'Murilo Rosa',
  handle: 'murilo-rosa',
  role: 'Senior Front-end Developer',
  headline: 'Senior front-end developer and Angular expert, available for freelance work',
  location: 'Kraków, Poland',
  origin: 'Brazil',
  spokenLanguages: ['Portuguese (native)', 'English', 'Spanish', 'Polish (learning)'],
  bio: [
    "I'm a Brazilian developer based in Kraków, Poland. For about nine years I have been building web applications, mostly on the front end with Angular, TypeScript and React, and more and more across the whole stack.",
    'I care about the details users feel but rarely notice: fast loads, interfaces that work with a keyboard and a screen reader, and code the next developer can change without fear.',
    'Besides my full-time role, I take on freelance projects. If you need a front end built, rescued or modernised, open the terminal below and type `contact`.',
  ],
  funFacts: [
    'This whole site is a working IDE. Try `neofetch` in the terminal.',
    'Speaks four languages, one of them still a work in progress (cześć!).',
  ],
  education: [],
  experience: [
    {
      company: 'Brown Brothers Harriman',
      role: 'Senior Full Stack Engineer',
      location: 'Kraków, Poland',
      period: { start: '2024' },
    },
    {
      company: 'Luxoft',
      role: 'Senior Front-end Engineer',
      location: 'Kraków, Poland',
      period: { start: '2022', end: '2023' },
    },
    {
      company: 'Emergn',
      role: 'Senior Front-end Engineer',
      location: 'Kraków, Poland',
      period: { start: '2022', end: '2023' },
    },
    {
      company: 'Avenue Code',
      role: 'Senior Front-end Developer',
      location: 'São Paulo, Brazil',
      period: { start: '2021', end: '2021' },
    },
    {
      company: 'Galeria Pagé Marketplace',
      role: 'Mid-level Front-end Developer',
      location: 'São Paulo, Brazil',
      period: { start: '2019', end: '2020' },
    },
    {
      company: 'CredGroup',
      role: 'Mid-level Front-end Developer',
      location: 'São Paulo, Brazil',
      period: { start: '2018', end: '2019' },
    },
    {
      company: 'Hystalo',
      role: 'Web Designer and Junior Front-end Developer',
      location: 'São Paulo, Brazil',
      period: { start: '2017', end: '2018' },
    },
  ],
  contact: {
    email: 'murilo.dev@proton.me',
    linkedin: 'https://www.linkedin.com/in/mozao',
  },
  cv: {
    regular: '/cv/murilo-rosa-cv.pdf',
    print: '/cv/murilo-rosa-cv-print.pdf',
  },
};
