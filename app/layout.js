import './globals.css';

export const metadata = { title: 'LLM Browser API', description: 'A Vercel-hosted Hugging Face LLM gateway' };

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
