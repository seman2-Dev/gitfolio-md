import type { Metadata } from 'next';
import BuilderClient from '@/components/BuilderClient';

export const metadata: Metadata = {
  title: 'Builder — Gitfolio.md',
  description: 'Design your GitHub profile README with a live preview.',
};

export default function BuilderPage() {
  return <BuilderClient />;
}
