import { getNews } from '@/lib/payload-api'
import NewsListingView from '@/components/news/NewsListingView'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Noticias | Radio Antena 9',
  description: 'Últimas noticias y actualidad de Barranca y la región Lima.',
}

export default async function NewsIndexPage() {
  const { docs: news, totalPages } = await getNews({
    limit: 12,
    page: 1,
  })

  return (
    <NewsListingView
      news={news}
      currentPage={1}
      totalPages={totalPages}
    />
  )
}
