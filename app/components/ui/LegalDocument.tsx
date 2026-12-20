import Link from 'next/link'

type Props = {
  title: string
  backHref: string
  backLabel: string
  html: string
}

// Renders a legal document (privacy policy / terms) from trusted Markdown in data/.
// Element styles are applied with arbitrary variants because the HTML comes from marked.
export function LegalDocument({ title, backHref, backLabel, html }: Props) {
  return (
    <main>
      <header className="mx-auto max-w-190 px-8 pt-36 pb-12 md:pt-48 md:pb-16">
        <Link
          href={backHref}
          className="text-xs font-bold tracking-[0.12em] text-white/60 transition-colors hover:text-white"
        >
          ← {backLabel}
        </Link>
        <h1 className="mt-10 text-2xl leading-snug font-bold md:text-4xl md:leading-snug">{title}</h1>
        <span className="mt-10 block h-px bg-linear-to-r from-accent-from to-accent-to" />
      </header>
      <div
        className="mx-auto max-w-190 px-8 text-sm leading-loose text-white/85 md:text-base md:leading-loose [&_a]:break-all [&_a]:underline [&_a]:decoration-white/30 [&_a]:underline-offset-4 [&_a]:transition-colors [&_a:hover]:decoration-white [&_code]:font-mono [&_code]:text-xs [&_h2]:mt-14 [&_h2]:border-t [&_h2]:border-white/10 [&_h2]:pt-10 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:tracking-[0.04em] [&_h2]:text-white md:[&_h2]:text-xl [&_h3]:mt-10 [&_h3]:font-bold [&_h3]:text-white [&_li]:mt-2 [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-4 [&_strong]:text-white [&_table]:mt-6 [&_table]:w-full [&_table]:text-left [&_table]:text-xs md:[&_table]:text-sm [&_td]:border-b [&_td]:border-white/10 [&_td]:py-3 [&_td]:pr-4 [&_td]:align-top [&_th]:border-b [&_th]:border-white/30 [&_th]:py-3 [&_th]:pr-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <div className="mx-auto mt-20 max-w-190 px-8">
        <Link
          href={backHref}
          className="text-xs font-bold tracking-[0.12em] text-white/60 transition-colors hover:text-white"
        >
          ← {backLabel}
        </Link>
      </div>
    </main>
  )
}
