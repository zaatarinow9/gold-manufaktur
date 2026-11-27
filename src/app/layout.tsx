import "./globals.css";

// The <html> and <body> tags are rendered by app/[locale]/layout.tsx, which
// knows the locale from the URL. Reading it here (via request headers) would
// force every page of the site to render on demand instead of being cached.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
