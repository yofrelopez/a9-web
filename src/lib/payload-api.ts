import { getPayload, Where } from 'payload'
import config from '@payload-config'
import type { NewsItem, NewsListResponse } from '@/types/news'
import type { Category } from '@/payload-types'
import { unstable_cache } from 'next/cache'

// Cliente Singleton para reusar la instancia
const getPayloadClient = async () => {
    return await getPayload({ config })
}

/**
 * Obtiene lista de noticias con filtros y paginación
 * Usa Local API para máxima velocidad (Server Components) y unstable_cache para evitar consultas a DB.
 */
export const getNews = unstable_cache(
    async (params: {
        limit?: number
        page?: number
        featured?: boolean
        categorySlug?: string
    } = {}): Promise<NewsListResponse> => {
        const payload = await getPayloadClient()
        const { limit = 10, page = 1, featured, categorySlug } = params

        const where: Where = {
            status: {
                equals: 'published',
            },
        }

        if (typeof featured === 'boolean') {
            where.featured = {
                equals: featured,
            }
        }

        if (categorySlug) {
            const categories = await payload.find({
                collection: 'categories',
                where: {
                    slug: {
                        equals: categorySlug,
                    },
                },
            })

            if (categories.docs.length > 0) {
                where.categories = {
                    contains: categories.docs[0].id,
                }
            } else {
                return {
                    docs: [],
                    hasNextPage: false,
                    hasPrevPage: false,
                    limit,
                    pagingCounter: 0,
                    totalDocs: 0,
                    totalPages: 0,
                }
            }
        }

        const result = await payload.find({
            collection: 'news',
            limit,
            page,
            sort: '-publishedAt',
            where,
            depth: 1,
            select: {
                title: true,
                slug: true,
                excerpt: true,
                featuredImage: true,
                author: true,
                categories: true,
                publishedAt: true,
                featured: true,
                status: true,
            },
        }) as unknown as NewsListResponse

        const docs = result.docs.map(transformNewsItem)

        return {
            ...result,
            docs,
        }
    },
    ['news-list-cache'],
    { tags: ['news'], revalidate: false }
)

/**
 * Obtiene una noticia individual por Slug
 */
export const getNewsBySlug = unstable_cache(
    async (slug: string): Promise<NewsItem | null> => {
        const payload = await getPayloadClient()

        const result = await payload.find({
            collection: 'news',
            where: {
                slug: {
                    equals: slug,
                },
                status: {
                    equals: 'published',
                },
            },
            limit: 1,
            depth: 1,
        })

        if (!result.docs || result.docs.length === 0) {
            return null
        }

        return transformNewsItem(result.docs[0] as unknown as NewsItem)
    },
    ['news-slug-cache'],
    { tags: ['news'], revalidate: false }
)

/**
 * Helper para normalizar datos (URLs de imágenes, nombres, etc)
 */
function transformNewsItem(item: NewsItem): NewsItem {
    // Manejo seguro de imagen con Fallback Robusto
    const media = item.featuredImage
    let imageUrl = '/images/placeholder.jpg'

    if (media && typeof media === 'object' && 'url' in media && media.url) {
        imageUrl = media.url
    } else {
        // FALLBACK TEMPORAL PARA DESARROLLO
        const seed = item.id || 'default'
        imageUrl = `https://picsum.photos/seed/${seed}/800/600`
    }

    // Manejo seguro de autor
    const author = item.author
    const authorName = (author && typeof author === 'object')
        ? `${author.firstName || ''} ${author.lastName || ''}`.trim()
        : 'Redacción'

    // Manejo de categorías
    const categories = Array.isArray(item.categories)
        ? item.categories
            .filter((cat): cat is Category => typeof cat === 'object')
            .map((cat) => cat.name)
            .filter((name): name is string => typeof name === 'string')
        : []

    return {
        ...item,
        imageUrl,
        authorName,
        categoryList: categories,
    }
}
