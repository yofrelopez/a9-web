import { getNews } from '@/lib/payload-api'
import NewsListingView from '@/components/news/NewsListingView'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'

interface Props {
  params: Promise<{ page: string }>
}

export async function generateStaticParams() {
  const { totalPages } = await getNews({ limit: 12, page: 1 })
  if (totalPages <= 1) return []

  return Array.from({ length: totalPages - 1 }, (_, i) => ({
    page: String(i + 2),
  }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params
  return {
    title: `Noticias - Página ${page} | Radio Antena 9`,
    description: 'Últimas noticias y actualidad de Barranca y la región Lima.',
  }
}

export default async function NewsPaginatedPage({ params }: Props) {
  const { page } = await params
  const pageNum = Number(page)

  if (!Number.isInteger(pageNum) || pageNum < 2) {
    notFound()
  }

  const { docs: news, totalPages } = await getNews({
    limit: 12,
    page: pageNum,
  })

  if (pageNum > totalPages || news.length === 0) {
    notFound()
  }

  return (
    <NewsListingView
      news={news}
      currentPage={pageNum}
      totalPages={totalPages}
    />
  )
}
