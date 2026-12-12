import type { CollectionEntry } from 'astro:content'
import { getAllAtfm } from './data'

export interface AtfmSection {

  id: string
  title: string
  href: string
  children: AtfmPage[]
}

export interface AtfmPage {
  id: string
  title: string
  href: string
}

const toPage = (entry: CollectionEntry<'atfm'>): AtfmPage => ({
  id: entry.id,
  title: entry.data.title,
  href: `/atfm/${entry.id}/`,
})

export async function getAtfmTree(): Promise<AtfmSection[]> {
  const all = await getAllAtfm()

  const sections = all.filter((entry) => !entry.id.includes('/'))

  const childrenBySection = new Map<string, CollectionEntry<'atfm'>[]>()
  for (const entry of all) {
    const slash = entry.id.indexOf('/')
    if (slash === -1) continue
    const sectionId = entry.id.slice(0, slash)
    const bucket = childrenBySection.get(sectionId)
    if (bucket) bucket.push(entry)
    else childrenBySection.set(sectionId, [entry])
  }

  return sections.map((section) => ({
    ...toPage(section),
    children: (childrenBySection.get(section.id) ?? []).map(toPage),
  }))
}

export async function getAtfmSectionChildren(sectionId: string): Promise<AtfmPage[]> {
  const tree = await getAtfmTree()
  return tree.find((section) => section.id === sectionId)?.children ?? []
}

export const isAtfmSection = (id: string): boolean => !id.includes('/')
