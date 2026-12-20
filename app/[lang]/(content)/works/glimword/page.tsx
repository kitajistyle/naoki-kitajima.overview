import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FaApple } from 'react-icons/fa6'
import { hasLocale } from '../../../dictionaries'
import { getGlimwordLp } from '../../../../../lib/data'
import { AppStoreBadge } from '../../../../components/ui/AppStoreBadge'
import { PageHeader } from '../../../../components/ui/PageHeader'
import { ViewMoreLink } from '../../../../components/ui/ViewMoreLink'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://kitajistyle.com'

export async function generateMetadata({ params }: PageProps<'/[lang]/works/glimword'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const lp = getGlimwordLp(lang)
  const isJa = lang === 'ja'
  return {
    title: isJa ? 'Glimword — ウィジェットで英単語' : 'Glimword — Vocabulary Widget',
    description: lp.tagline,
    keywords: isJa
      ? ['Glimword', 'グリムワード', '英単語', 'ウィジェット', 'iOS', 'アプリ']
      : ['Glimword', 'English vocabulary', 'widget', 'iOS', 'app'],
    alternates: {
      canonical: `/${lang}/works/glimword`,
      languages: { en: '/en/works/glimword', ja: '/ja/works/glimword', 'x-default': '/en/works/glimword' },
    },
    openGraph: {
      title: 'Glimword',
      description: lp.tagline,
    },
  }
}

const sectionClass = 'border-t border-white/10 py-12 md:py-16'
const headingClass = 'text-xl font-bold tracking-[0.04em] md:text-2xl'
const linkClass =
  'font-bold underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white'

export default async function GlimwordPage({ params }: PageProps<'/[lang]/works/glimword'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const lp = getGlimwordLp(lang)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Glimword',
    description: lp.tagline,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'iOS',
    url: `${siteUrl}/${lang}/works/glimword`,
    ...(lp.appStoreUrl ? { downloadUrl: lp.appStoreUrl } : {}),
    author: { '@type': 'Person', name: 'きたじー', url: siteUrl },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main>
        <PageHeader title="Glimword" sub="iOS App" lead={lp.tagline} />
        <div className="mx-auto max-w-300 px-8 md:px-16">
          <div className="max-w-2xl">
            <p className="text-sm leading-loose text-white/80 md:text-base">{lp.lead}</p>
            <div className="mt-10 pb-12 md:pb-16">
              {lp.appStoreUrl ? (
                <AppStoreBadge href={lp.appStoreUrl} />
              ) : (
                <span className="inline-flex items-center gap-2.5 rounded-lg border border-zinc-600 bg-black px-4 py-2 text-white">
                  <FaApple aria-hidden="true" className="text-2xl" />
                  <span className="text-sm font-semibold">{lp.comingSoon}</span>
                </span>
              )}
            </div>

            <section className={sectionClass}>
              <h2 className={headingClass}>{lp.featuresHeading}</h2>
              <ul className="mt-8 space-y-8">
                {lp.features.map((feature) => (
                  <li key={feature.title}>
                    <h3 className="font-bold">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-loose text-white/80 md:text-base">{feature.body}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className={sectionClass}>
              <h2 className={headingClass}>{lp.proHeading}</h2>
              <p className="mt-6 text-sm leading-loose text-white/80 md:text-base">{lp.proLead}</p>
              <ul className="mt-6 list-disc space-y-2 pl-6 text-sm leading-loose text-white/80 md:text-base">
                {lp.proFeatures.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                {lp.plans.map((plan) => (
                  <li key={plan.name} className="border border-white/15 bg-ink-deep p-6">
                    <h3 className="text-xs font-bold tracking-[0.2em] text-muted">{plan.name}</h3>
                    <p className="mt-3 text-2xl font-bold">{plan.price}</p>
                    {plan.note ? (
                      <p className="mt-3 inline-block bg-linear-to-r from-accent-from to-accent-to px-2 py-0.5 text-[11px] font-bold tracking-[0.08em]">
                        {plan.note}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-white/60">{lp.priceNote}</p>
              <ul className="mt-8 list-disc space-y-3 pl-6 text-sm leading-loose text-white/80">
                {lp.subscriptionTerms.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className={sectionClass}>
              <h2 className={headingClass}>{lp.supportHeading}</h2>
              <p className="mt-6 text-sm leading-loose text-white/80 md:text-base">{lp.supportBody}</p>
              <p className="mt-4 text-sm md:text-base">
                <a href={`mailto:${lp.contact}`} className={linkClass}>
                  {lp.contact}
                </a>
              </p>
            </section>

            <section className={sectionClass}>
              <h2 className={headingClass}>{lp.legalHeading}</h2>
              <ul className="mt-6 space-y-3 text-sm md:text-base">
                <li>
                  <Link href={`/${lang}/works/glimword/privacy`} className={linkClass}>
                    {lp.privacyLabel}
                  </Link>
                </li>
                <li>
                  <Link href={`/${lang}/works/glimword/terms`} className={linkClass}>
                    {lp.termsLabel}
                  </Link>
                </li>
                <li>
                  <a href={lp.eulaUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {lp.eulaLabel}
                  </a>
                </li>
              </ul>
            </section>
          </div>
          <div className="mt-8">
            <ViewMoreLink href={`/${lang}/works`} label="Works" />
          </div>
        </div>
      </main>
    </>
  )
}
