export type SectionType =
  | 'banner'
  | 'intro'
  | 'about'
  | 'skills'
  | 'stats'
  | 'languages'
  | 'repos'
  | 'activity'
  | 'trophies'
  | 'social'
  | 'experience'
  | 'contact'
  | 'visitors'
  | 'footer'
  | 'custom';

export interface SectionDef {
  id: string;
  type: SectionType;
  enabled: boolean;
  template: string;
  /** Optional heading override (e.g. "🚀 What I build"). */
  heading?: string;
}

export interface ProfileInfo {
  username: string;
  name: string;
  tagline: string;
  bio: string;
  location: string;
  company: string;
  email: string;
  website: string;
  /** Short highlights used by the "facts" About design. */
  working: string;
  learning: string;
  askMe: string;
  funFact: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
}

export interface ExperienceItem {
  id: string;
  kind: 'work' | 'education';
  title: string;
  org: string;
  period: string;
  description: string;
}

export interface Colors {
  bg: string;
  bg2: string;
  text: string;
  muted: string;
  accent: string;
  border: string;
}

export type FontKey = 'sans' | 'serif' | 'mono';

export interface ThemeSettings {
  preset: string;
  /** Hex values without "#". */
  overrides: Partial<Colors>;
  gradient: boolean;
  font: FontKey;
  radius: number;
  borderWidth: number;
}

export interface Config {
  version: 1;
  profile: ProfileInfo;
  socials: SocialLink[];
  skills: string[];
  /** "owner/repo" */
  repos: string[];
  experience: ExperienceItem[];
  banner: { title: string; subtitle: string };
  customMarkdown: string;
  sections: SectionDef[];
  theme: ThemeSettings;
  /** Origin that hosts the image endpoints, e.g. https://gitfolio.md */
  baseUrl: string;
}

export interface LanguageShare {
  name: string;
  percent: number;
}

export interface UserData {
  login: string;
  name: string;
  bio: string;
  avatar: string;
  location: string;
  company: string;
  blog: string;
  email: string;
  followers: number;
  following: number;
  publicRepos: number;
  stars: number;
  languages: LanguageShare[];
  createdAt: string;
}

export interface RepoInfo {
  fullName: string;
  name: string;
  owner: string;
  description: string;
  language: string | null;
  stars: number;
  forks: number;
  issues: number;
  url: string;
  license: string;
  topics: string[];
  pushedAt: string;
  archived: boolean;
}

export interface DataCache {
  user: UserData | null;
  repos: Record<string, RepoInfo>;
}
