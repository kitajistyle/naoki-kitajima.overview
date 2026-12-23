import { Geist, Geist_Mono } from 'next/font/google'
import { notFound } from 'next/navigation'
import { hasLocale, getDictionary } from './dictionaries'
import { Header } from '../components/ui/Header'
import { Footer } from '../components/ui/Footer'
import { FooterGate } from '../components/ui/FooterGate'
import { SwarmPrepaint } from '../components/ui/SwarmPrepaint'
import { CursorSwarm } from '../components/ui/CursorSwarm'
import { getProfile } from '../../lib/data'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] })

export async function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'ja' }]
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const dict = await getDictionary(lang)
  const { links: socialLinks } = getProfile(lang)

  const navItems = [
    { label: dict.nav.home, href: `/${lang}` },
    { label: dict.nav.about, href: `/${lang}/about` },
    { label: dict.nav.works, href: `/${lang}/works` },
    { label: dict.nav.blog, href: `/${lang}/blog` },
    { label: dict.nav.like, href: `/${lang}/like` },
    { label: dict.nav.contact, href: `/${lang}/contact` },
  ]

  return (
    // data-swarm is set by SwarmPrepaint before hydration, hence suppressHydrationWarning.
    // While it is "pending" the page is hidden until the cursor swarm takes over.
    <html
      lang={lang}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased [&[data-swarm=pending]_body>header]:opacity-0 [&[data-swarm=pending]_footer]:opacity-0 [&[data-swarm=pending]_main]:opacity-0`}
    >
      <body className="min-h-full flex flex-col tracking-[0.02em]">
        <SwarmPrepaint />
        <Header lang={lang} navItems={navItems} socialLinks={socialLinks} />
        <div className="flex-1 flex flex-col">
          {children}
        </div>
        <FooterGate>
          <Footer lang={lang} navItems={navItems} socialLinks={socialLinks} />
        </FooterGate>
        <CursorSwarm />
      </body>
    </html>
  )
}
