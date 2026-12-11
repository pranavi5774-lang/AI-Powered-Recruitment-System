import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/sonner'
import { ThemeProvider } from '@/components/theme-provider'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'HireSphere AI — AI-Powered Recruitment System',
  description:
    'HireSphere AI is a recruitment platform with explainable TF-IDF resume matching, applicant pipeline management, interview scheduling and human-led hiring decisions.',
  keywords: [
    'HireSphere AI',
    'recruitment',
    'applicant tracking system',
    'TF-IDF resume matching',
    'HR recruitment',
    'Next.js',
    'TypeScript',
  ],
  authors: [{ name: 'HireSphere AI' }],
  icons: {
    icon: '/logo.svg',
  },
  openGraph: {
    title: 'HireSphere AI — AI-Powered Recruitment',
    description:
      'Explainable AI resume screening, applicant tracking and interview management in one recruitment platform.',
    siteName: 'HireSphere AI',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground min-h-screen flex flex-col`}
      >
        <ThemeProvider>{children}</ThemeProvider>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  )
}
