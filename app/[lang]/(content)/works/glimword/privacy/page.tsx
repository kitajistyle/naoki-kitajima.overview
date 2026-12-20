import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { hasLocale } from '../../../../dictionaries'
import { getGlimwordLegalHtml } from '../../../../../../lib/data'
import { LegalDocument } from '../../../../../components/ui/LegalDocument'

export async function generateMetadata({ params }: PageProps<'/[lang]/works/glimword/privacy'>): Promise<Metadata> {
  const { lang } = await params
  const isJa = lang === 'ja'
  return {
    title: isJa ? 'Glimword プライバシーポリシー' : 'Glimword Privacy Policy',
    description: isJa ? 'iOS アプリ Glimword のプライバシーポリシー。' : 'Privacy policy of the iOS app Glimword.',
    alternates: {
      canonical: `/${lang}/works/glimword/privacy`,
      languages: {
        en: '/en/works/glimword/privacy',
        ja: '/ja/works/glimword/privacy',
        'x-default': '/en/works/glimword/privacy',
      },
    },
  }
}

export default async function GlimwordPrivacyPage({ params }: PageProps<'/[lang]/works/glimword/privacy'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const isJa = lang === 'ja'

  return (
    <LegalDocument
      title={isJa ? 'Glimword プライバシーポリシー' : 'Glimword Privacy Policy'}
      backHref={`/${lang}/works/glimword`}
      backLabel="Glimword"
      html={getGlimwordLegalHtml(lang, 'privacy')}
    />
  )
}
