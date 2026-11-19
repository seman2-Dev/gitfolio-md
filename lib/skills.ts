export type SkillCategory = 'Languages' | 'Frameworks & Web' | 'Databases' | 'Cloud & DevOps' | 'Tools' | 'Other';

export const SKILL_CATEGORIES: { id: SkillCategory; emoji: string }[] = [
  { id: 'Languages', emoji: '💻' },
  { id: 'Frameworks & Web', emoji: '🌐' },
  { id: 'Databases', emoji: '🗄️' },
  { id: 'Cloud & DevOps', emoji: '☁️' },
  { id: 'Tools', emoji: '⚙️' },
  { id: 'Other', emoji: '✨' },
];

export interface SkillInfo {
  name: string;
  color: string;
  /** simple-icons slug used by shields.io badges. */
  logo: string;
  /** skillicons.dev id, when that service has an icon for it. */
  si?: string;
  cat: SkillCategory;
}

const L: SkillCategory = 'Languages';
const W: SkillCategory = 'Frameworks & Web';
const D: SkillCategory = 'Databases';
const C: SkillCategory = 'Cloud & DevOps';
const T: SkillCategory = 'Tools';

export const KNOWN_SKILLS: SkillInfo[] = [
  { name: 'JavaScript', color: 'F7DF1E', logo: 'javascript', si: 'js', cat: L },
  { name: 'TypeScript', color: '3178C6', logo: 'typescript', si: 'ts', cat: L },
  { name: 'Python', color: '3776AB', logo: 'python', si: 'py', cat: L },
  { name: 'Go', color: '00ADD8', logo: 'go', si: 'go', cat: L },
  { name: 'Rust', color: '000000', logo: 'rust', si: 'rust', cat: L },
  { name: 'Java', color: 'ED8B00', logo: 'openjdk', si: 'java', cat: L },
  { name: 'Kotlin', color: '7F52FF', logo: 'kotlin', si: 'kotlin', cat: L },
  { name: 'Swift', color: 'F05138', logo: 'swift', si: 'swift', cat: L },
  { name: 'C++', color: '00599C', logo: 'cplusplus', si: 'cpp', cat: L },
  { name: 'C#', color: '512BD4', logo: 'dotnet', si: 'cs', cat: L },
  { name: 'PHP', color: '777BB4', logo: 'php', si: 'php', cat: L },
  { name: 'Ruby', color: 'CC342D', logo: 'ruby', si: 'ruby', cat: L },
  { name: 'Dart', color: '0175C2', logo: 'dart', si: 'dart', cat: L },
  { name: 'Bash', color: '4EAA25', logo: 'gnubash', si: 'bash', cat: L },
  { name: 'HTML5', color: 'E34F26', logo: 'html5', si: 'html', cat: W },
  { name: 'CSS3', color: '1572B6', logo: 'css3', si: 'css', cat: W },
  { name: 'Sass', color: 'CC6699', logo: 'sass', si: 'sass', cat: W },
  { name: 'React', color: '20232A', logo: 'react', si: 'react', cat: W },
  { name: 'Next.js', color: '000000', logo: 'nextdotjs', si: 'nextjs', cat: W },
  { name: 'Vue.js', color: '4FC08D', logo: 'vuedotjs', si: 'vue', cat: W },
  { name: 'Svelte', color: 'FF3E00', logo: 'svelte', si: 'svelte', cat: W },
  { name: 'Angular', color: 'DD0031', logo: 'angular', si: 'angular', cat: W },
  { name: 'Tailwind CSS', color: '06B6D4', logo: 'tailwindcss', si: 'tailwind', cat: W },
  { name: 'Vite', color: '646CFF', logo: 'vite', si: 'vite', cat: W },
  { name: 'Redux', color: '764ABC', logo: 'redux', si: 'redux', cat: W },
  { name: 'Node.js', color: '339933', logo: 'nodedotjs', si: 'nodejs', cat: W },
  { name: 'Express', color: '000000', logo: 'express', si: 'express', cat: W },
  { name: 'Django', color: '092E20', logo: 'django', si: 'django', cat: W },
  { name: 'Laravel', color: 'FF2D20', logo: 'laravel', si: 'laravel', cat: W },
  { name: 'Flutter', color: '02569B', logo: 'flutter', si: 'flutter', cat: W },
  { name: 'GraphQL', color: 'E10098', logo: 'graphql', si: 'graphql', cat: W },
  { name: 'PostgreSQL', color: '4169E1', logo: 'postgresql', si: 'postgres', cat: D },
  { name: 'MySQL', color: '4479A1', logo: 'mysql', si: 'mysql', cat: D },
  { name: 'MongoDB', color: '47A248', logo: 'mongodb', si: 'mongodb', cat: D },
  { name: 'Redis', color: 'DC382D', logo: 'redis', si: 'redis', cat: D },
  { name: 'SQLite', color: '003B57', logo: 'sqlite', si: 'sqlite', cat: D },
  { name: 'Firebase', color: 'FFCA28', logo: 'firebase', si: 'firebase', cat: D },
  { name: 'Supabase', color: '3FCF8E', logo: 'supabase', si: 'supabase', cat: D },
  { name: 'Prisma', color: '2D3748', logo: 'prisma', si: 'prisma', cat: D },
  { name: 'Docker', color: '2496ED', logo: 'docker', si: 'docker', cat: C },
  { name: 'Kubernetes', color: '326CE5', logo: 'kubernetes', si: 'kubernetes', cat: C },
  { name: 'AWS', color: '232F3E', logo: 'amazonaws', si: 'aws', cat: C },
  { name: 'Azure', color: '0078D4', logo: 'microsoftazure', si: 'azure', cat: C },
  { name: 'Vercel', color: '000000', logo: 'vercel', si: 'vercel', cat: C },
  { name: 'Netlify', color: '00C7B7', logo: 'netlify', si: 'netlify', cat: C },
  { name: 'GitHub Actions', color: '2088FF', logo: 'githubactions', si: 'githubactions', cat: C },
  { name: 'Nginx', color: '009639', logo: 'nginx', si: 'nginx', cat: C },
  { name: 'Git', color: 'F05032', logo: 'git', si: 'git', cat: T },
  { name: 'GitHub', color: '181717', logo: 'github', si: 'github', cat: T },
  { name: 'VS Code', color: '007ACC', logo: 'visualstudiocode', si: 'vscode', cat: T },
  { name: 'Linux', color: 'FCC624', logo: 'linux', si: 'linux', cat: T },
  { name: 'Windows', color: '0078D6', logo: 'windows', si: 'windows', cat: T },
  { name: 'Figma', color: 'F24E1E', logo: 'figma', si: 'figma', cat: T },
  { name: 'Postman', color: 'FF6C37', logo: 'postman', si: 'postman', cat: T },
  { name: 'Jest', color: 'C21325', logo: 'jest', si: 'jest', cat: T },
];

const byName = new Map(KNOWN_SKILLS.map((s) => [s.name.toLowerCase(), s]));

export function skillInfo(name: string): SkillInfo {
  const known = byName.get(name.trim().toLowerCase());
  if (known) return known;
  return {
    name: name.trim(),
    color: '6B7280',
    logo: name.trim().toLowerCase().replace(/[^a-z0-9]/g, ''),
    cat: 'Other',
  };
}

/** Text colour that stays readable on a given hex background. */
export function readableOn(hex: string): string {
  const n = parseInt(hex, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '000000' : 'ffffff';
}

/** Builds a skillicons.dev URL for the skills that have an icon; returns the leftovers separately. */
export function skilliconsUrl(names: string[], mode: 'dark' | 'light', perLine = 10): { url: string; rest: SkillInfo[] } | null {
  const infos = names.map(skillInfo);
  const withIcon = infos.filter((k) => k.si);
  if (!withIcon.length) return null;
  const ids = withIcon.map((k) => k.si).join(',');
  return { url: `https://skillicons.dev/icons?i=${ids}&theme=${mode}&perline=${perLine}`, rest: infos.filter((k) => !k.si) };
}

export function skilliconsRow(names: string[], mode: 'dark' | 'light'): string {
  const ids = names.map((n) => skillInfo(n).si).filter(Boolean);
  return ids.length ? `https://skillicons.dev/icons?i=${ids.join(',')}&theme=${mode}` : '';
}
