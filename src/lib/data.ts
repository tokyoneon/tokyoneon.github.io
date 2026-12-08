import { getCollection, type CollectionEntry } from 'astro:content'

export function postsSort(posts: CollectionEntry<'posts'>[]) {
  return posts.slice().sort((a, b) => {
    const dateA = a.data.updatedDate ?? a.data.pubDate
    const dateB = b.data.updatedDate ?? b.data.pubDate
    return new Date(dateB).getTime() - new Date(dateA).getTime()
  })
}

export async function getAllPosts(): Promise<CollectionEntry<'posts'>[]> {
  const allPosts = await getCollection('posts')
  return postsSort(allPosts.filter((post) => !post.data.draft))
}

export async function getPinnedPosts(): Promise<CollectionEntry<'posts'>[]> {
  const allPosts = await getCollection('posts')
  const pinnedPosts = allPosts.filter((post) => post.data.pinned)
  return postsSort(pinnedPosts)
}

export async function getNumPosts(size: number): Promise<CollectionEntry<'posts'>[]> {
  const allPosts = await getCollection('posts')
  return postsSort(allPosts.filter((post) => !post.data.draft)).slice(0, size)
}

export type TaggableEntry = CollectionEntry<'posts'> | CollectionEntry<'archive'>

export async function getAllTaggable(): Promise<TaggableEntry[]> {
  const [allPosts, allArchive] = await Promise.all([getAllPosts(), getAllArchive()])
  return [...allPosts, ...allArchive].sort((a, b) => {
    const dateA = a.data.updatedDate ?? a.data.pubDate
    const dateB = b.data.updatedDate ?? b.data.pubDate
    return new Date(dateB).getTime() - new Date(dateA).getTime()
  })
}

export async function getAllTags(): Promise<Record<string, number>> {
  const entries = await getAllTaggable()
  const tags = entries.flatMap((post) => post.data.tags || [])
  return tags.reduce(
    (acc, tag) => {
      acc[tag] = (acc[tag] || 0) + 1
      return acc
    },
    {} as Record<string, number>
  )
}

export async function getAllArchive(): Promise<CollectionEntry<'archive'>[]> {
  const all = await getCollection('archive')
  return all
    .filter((post) => !post.data.draft)
    .slice()
    .sort((a, b) => {
      const dateA = a.data.updatedDate ?? a.data.pubDate
      const dateB = b.data.updatedDate ?? b.data.pubDate
      return new Date(dateB).getTime() - new Date(dateA).getTime()
    })
}

export async function getAllAtfm(): Promise<CollectionEntry<'atfm'>[]> {
  const all = await getCollection('atfm')
  return all
    .filter((entry) => !entry.data.draft)
    .slice()
    .sort((a, b) => (a.data.order ?? 99) - (b.data.order ?? 99) || a.data.title.localeCompare(b.data.title))
}

export async function getAllProjects(): Promise<CollectionEntry<'projects'>[]> {
  const allProjects = await getCollection('projects')
  return allProjects.filter((project) => !project.data.draft).sort((a, b) => (a.data.order ?? 99) - (b.data.order ?? 99))
}
