import type { CollectionEntry } from 'astro:content'
import type { MarkdownHeading } from 'astro'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...classes: ClassValue[]) {
  return twMerge(clsx(classes))
}

let uidCounter = 0
export function nextUid(prefix: string) {
  return `${prefix}-${++uidCounter}`
}

export type TocEntry = MarkdownHeading & {

  order: number | null

  relativeDepth: number
}

export function buildTocEntries(headings: MarkdownHeading[]): TocEntry[] {
  const filtered = headings.filter((h) => h.depth <= 4 && h.text.trim()).map((h) => ({ ...h, text: h.text.replace(/\s*[Hh][1-6]$/g, '') }))

  const minDepth = filtered.length > 0 ? Math.min(...filtered.map((h) => h.depth)) : 2

  let topLevelCount = 0
  return filtered.map((h) => ({
    ...h,
    order: h.depth === minDepth ? ++topLevelCount : null,
    relativeDepth: h.depth - minDepth,
  }))
}

export function tocIndentClass(relativeDepth: number) {
  return ['ml-0', 'ml-4', 'ml-8', 'ml-12'][relativeDepth] || 'ml-12'
}

export function postsSort(posts: CollectionEntry<'posts'>[]) {
  return posts.slice().sort((a, b) => {
    const dateA = a.data.updatedDate ?? a.data.pubDate
    const dateB = b.data.updatedDate ?? b.data.pubDate
    return new Date(dateB).getTime() - new Date(dateA).getTime()
  })
}

export const formatYear = (date: Date): string => String(date.getUTCFullYear())

export type DateFormat = 'default' | 'dot' | 'short' | 'iso' | 'chinese'

export const formatDate = (date: Date, format: DateFormat = 'default'): string => {
  switch (format) {
    case 'dot':

      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}.${month}.${day}`

    case 'short':

      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })

    case 'iso':

      return date.toISOString().split('T')[0]

    case 'chinese':

      const chineseYear = date.getFullYear()
      const chineseMonth = date.getMonth() + 1
      const chineseDay = date.getDate()
      return `${chineseYear}年${chineseMonth}月${chineseDay}日`

    case 'default':
    default:

      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
  }
}
