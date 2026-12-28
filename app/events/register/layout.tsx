import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Register',
  description: 'Register for one of our upcoming events.'
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
