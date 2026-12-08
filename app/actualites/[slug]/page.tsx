// app/actualites/[slug]/page.tsx
import { notFound } from "next/navigation"
import ArticleContent from "@/components/news/article-content"

const actualites = [
  {
    id: "1",
    title: "Lancement du programme Code4Agriculture",
    slug: "code4agriculture", // Doit MATCHER avec l'URL
    date: "15 Juin 2023",
    content: "Contenu détaillé..."
  }
]

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const actualite = actualites.find((a) => a.slug === slug)
  
  if (!actualite) return notFound()

  return <ArticleContent article={actualite} />
}
