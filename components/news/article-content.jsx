"use client"

import usePlatformText from "@/components/i18n/use-platform-text"

export default function ArticleContent({ article }) {
  const text = usePlatformText()
  const editorial = text.locale === "en" ? article.translations?.en : null
  return <div className="container mx-auto py-8">
    <h1 className="mb-4 text-3xl font-bold">{editorial?.title || text(article.title)}</h1>
    <p className="mb-8 text-gray-500">{text(article.date)}</p>
    <div className="prose max-w-none">{editorial?.content || text(article.content)}</div>
  </div>
}
