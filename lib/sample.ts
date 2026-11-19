import type { RepoInfo, UserData } from './types';

/** Placeholder data used by the live preview until real GitHub data has been fetched. */
export function sampleUser(login: string): UserData {
  return {
    login: login || 'octocat',
    name: login || 'octocat',
    bio: '',
    avatar: '',
    location: '',
    company: '',
    blog: '',
    email: '',
    followers: 128,
    following: 36,
    publicRepos: 42,
    stars: 1520,
    languages: [
      { name: 'TypeScript', percent: 38.4 },
      { name: 'JavaScript', percent: 21.7 },
      { name: 'Python', percent: 15.2 },
      { name: 'CSS', percent: 10.9 },
      { name: 'Go', percent: 8.1 },
      { name: 'Shell', percent: 5.7 },
    ],
    createdAt: '2018-03-14T00:00:00Z',
  };
}

export function sampleRepo(fullName: string): RepoInfo {
  const [owner = 'owner', name = 'repository'] = fullName.split('/');
  return {
    fullName,
    name,
    owner,
    description: 'Repository details load automatically once the GitHub data is fetched.',
    language: 'TypeScript',
    stars: 248,
    forks: 31,
    issues: 4,
    url: `https://github.com/${fullName}`,
    license: 'MIT',
    topics: ['react', 'nodejs', 'open-source'],
    pushedAt: new Date().toISOString(),
    archived: false,
  };
}
