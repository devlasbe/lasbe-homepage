import type { Metadata } from 'next'
import './globals.css'
import 'react-notion-x/src/styles.css'
import 'prismjs/themes/prism-tomorrow.css'
import 'katex/dist/katex.min.css'
import { Nanum_Gothic_Coding } from 'next/font/google'
import { GoogleAnalytics } from '@next/third-parties/google'
import Provider from '@/components/Provider'
import { SEO, SEO_OPEN_GRAPH_BASE, SEO_TWITTER_BASE } from '@/constants/seo'
import Desktop from '@/components/desktop/Desktop'
import { PUBLIC_WINDOW_CONFIGS } from '@/constants/windowConfigs'
import { profile } from '@/constants/profile'

const nanumGothicCoding = Nanum_Gothic_Coding({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-main'
})

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: SEO.AUTHOR_NAME,
  alternateName: 'lasbe',
  url: SEO.SITE_URL,
  image: SEO.OG_IMAGE_URL,
  jobTitle: 'Frontend Developer',
  sameAs: [SEO.GITHUB_URL]
}

export const metadata: Metadata = {
  metadataBase: new URL(SEO.SITE_URL),
  title: { default: SEO.SITE_TITLE, template: SEO.TITLE_TEMPLATE },
  description: SEO.SITE_DESCRIPTION,
  keywords: SEO.SITE_KEYWORDS,
  openGraph: {
    ...SEO_OPEN_GRAPH_BASE,
    title: SEO.SITE_TITLE,
    description: SEO.SITE_DESCRIPTION,
    url: SEO.SITE_URL
  },
  twitter: {
    ...SEO_TWITTER_BASE,
    title: SEO.SITE_TITLE,
    description: SEO.SITE_DESCRIPTION
  },
  verification: {
    google: SEO.GOOGLE_VERIFICATION,
    other: {
      'naver-site-verification': [SEO.NAVER_VERIFICATION]
    }
  },
  other: {
    'google-adsense-account': 'ca-pub-5062353666072244'
  }
}

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko">
      <body className={`${nanumGothicCoding.variable} font-main antialiased overflow-x-hidden text-neutral-900`}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Provider><Desktop />{children}</Provider>
        {/* JS가 꺼져 있으면 부팅 화면이 계속 덮이므로, 같은 내용(프로필 요약 + 창 링크)을 그 위에 보여준다 */}
        <noscript>
          <div className="fixed inset-0 z-[10000] overflow-auto bg-gray-300 p-4 text-black">
            <h1 className="text-system-heading font-bold">{profile.name} - {profile.title}</h1>
            <p>{profile.introduction}</p>
            <p>{profile.interests}</p>
            <p>{profile.specialty} / {profile.status}</p>
            <ul className="mt-4 list-disc pl-6">
              {PUBLIC_WINDOW_CONFIGS.map((config) => (
                <li key={config.id}><a className="underline" href={`/${config.id}`}>{config.label}</a> - {config.readmeDesc}</li>
              ))}
            </ul>
          </div>
        </noscript>
      </body>
      <GoogleAnalytics gaId={SEO.GA_MEASUREMENT_ID} />
    </html>
  )
}
