import type { Period } from '../time/period';

export type TechnologyId = string;
export type ProjectId = string;

export type TechnologyCategory =
  'language' | 'framework' | 'library' | 'runtime' | 'styling' | 'testing' | 'tooling' | 'design' | 'architecture';

export interface Technology {
  readonly id: TechnologyId;
  readonly name: string;
  readonly category: TechnologyCategory;
  readonly color: string;
  readonly monogram: string;
  readonly description: string;
  readonly url?: string;
  readonly years?: number;
}

export interface ProjectLink {
  readonly label: string;
  readonly url: string;
}

export interface Project {
  readonly id: ProjectId;
  readonly name: string;
  readonly summary: string;
  readonly company: string;
  readonly role?: string;
  readonly period: Period;
  readonly technologies: readonly TechnologyId[];
  readonly highlights?: readonly string[];
  readonly links?: readonly ProjectLink[];
  readonly sample?: boolean;
}

export interface Position {
  readonly company: string;
  readonly role: string;
  readonly location?: string;
  readonly period: Period;
}

export interface Education {
  readonly institution: string;
  readonly degree: string;
  readonly period: Period;
}

export interface ContactLinks {
  readonly email?: string;
  readonly linkedin?: string;
  readonly github?: string;
  readonly website?: string;
}

export interface CvFiles {
  readonly regular: string;
  readonly print: string;
}

export interface Profile {
  readonly name: string;
  readonly handle: string;
  readonly role: string;
  readonly headline: string;
  readonly location: string;
  readonly origin: string;
  readonly spokenLanguages: readonly string[];
  readonly bio: readonly string[];
  readonly funFacts: readonly string[];
  readonly education: readonly Education[];
  readonly experience: readonly Position[];
  readonly contact: ContactLinks;
  readonly cv: CvFiles;
}

export interface PortfolioContent {
  readonly profile: Profile;
  readonly projects: readonly Project[];
  readonly technologies: readonly Technology[];
}
