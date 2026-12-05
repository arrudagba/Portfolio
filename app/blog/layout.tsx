import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'Blog',
    template: '%s | Gabriel Arruda.',
  },
  description:
    'Posts by Gabriel Arruda on embedded systems, hardware hacking, Rust, C and application security.',
};

// The theme comes from the ThemeProvider in the root layout. A second provider
// here used to give the blog its own copy of the theme state.
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
