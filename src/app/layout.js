import './globals.css'

export const metadata = {
  title: 'Smart PDF Invoice Parser | Automated Data Extraction',
  description:
    'Instantly parse and extract supplier invoice data from PDFs to Excel.',
  openGraph: {
    title: 'Smart PDF Invoice Parser | Automated Data Extraction',
    description:
      'Instantly parse and extract supplier invoice data from PDFs to Excel.',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  )
}
