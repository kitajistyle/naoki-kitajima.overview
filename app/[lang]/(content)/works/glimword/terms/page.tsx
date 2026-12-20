import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { hasLocale } from '../../../../dictionaries'
import { getGlimwordLegalHtml } from '../../../../../../lib/data'
import { LegalDocument } from '../../../../../components/ui/LegalDocument'

export async function generateMetadata({ params }: PageProps<'/[lang]/works/glimword/terms'>): Promise<Metadata> {
  const { lang } = await params
  const isJa = lang === 'ja'
  return {
    title: isJa ? 'Glimword 利用規約' : 'Glimword Terms of Service',
    description: isJa ? 'iOS アプリ Glimword の利用規約。' : 'Terms of service of the iOS app Glimword.',
    alternates: {
      canonical: `/${lang}/works/glimword/terms`,
      languages: {
        en: '/en/works/glimword/terms',
        ja: '/ja/works/glimword/terms',
        'x-default': '/en/works/glimword/terms',
      },
    },
  }
}

export default async function GlimwordTermsPage({ params }: PageProps<'/[lang]/works/glimword/terms'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const isJa = lang === 'ja'

  return (
    <LegalDocument
      title={isJa ? 'Glimword 利用規約' : 'Glimword Terms of Service'}
      backHref={`/${lang}/works/glimword`}
      backLabel="Glimword"
      html={getGlimwordLegalHtml(lang, 'terms')}
    />
  )
}
