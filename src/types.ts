import type { ImageMetadata } from 'astro'

export type Site = {
  title: string
  base: string
  description: string
  lang: string
  author: string
  website: string
  ogImage: string
  transition: boolean
  themeAnimation: boolean
}

export type CoverLayout = 'left' | 'right'

export type PostCardType = 'compact' | 'image' | 'time-line' | 'minimal' | 'cover'

export interface PostCardPageConfig {
  type: PostCardType
  size: number
  coverLayout?: CoverLayout
}

export type PostType = 'metaOnly' | 'coverSplit' | 'coverTop'

export interface PostConfig {
  title: string
  description: string
  introduce: string
  author: string
  homePageConfig: PostCardPageConfig
  postPageConfig: PostCardPageConfig
  tagsPageConfig: PostCardPageConfig
  postType: PostType
  ogImageUseCover: boolean
  imageDarkenInDark: boolean
  readMoreText: string
  prevPageText: string
  nextPageText: string
  tocText: string
  backToPostsText: string
  nextPostText: string
  prevPostText: string
  recommendText: string
  wordCountView: boolean
}

export interface TagsConfig {
  title: string
  description: string
  introduce: string
}

export interface Skill {
  icon: string
  name: string
  url?: string
}

export interface SkillData {
  direction: 'left' | 'right'
  skills: Skill[]
}

export interface SkillsShowcaseConfig {
  SKILLS_ENABLED: boolean
  SKILLS_DATA: SkillData[]
}

export type GithubConfig = {
  ENABLED: boolean
  GITHUB_USERNAME: string
  TOOLTIP_ENABLED: boolean
}

export type Link = {
  name: string
  url: string
}

export type SocialLink = {
  name: string
  url: string
  icon: string
  count?: number
}

export interface ProjectConfig {
  title: string
  description: string
  introduce: string
}

export type IconType = 'icon' | 'image'

export type CoverVariant = '2x3' | '3x4' | '1x1' | '4x3' | '9x16'

export interface BookCover {
  src: string | ImageMetadata
  alt: string
  width: number
  height: number
  variant: CoverVariant
  caption?: string
}

export interface ResolvedBookCover {
  thumb: string
  thumbWidth: number
  thumbHeight: number
  full: string
  alt: string
  variant: CoverVariant
  caption?: string
}

export interface BooksConfig {
  title: string
  description: string
  introduce: string
}

export type TimelineIconType = 'emoji' | 'icon' | 'color' | 'number' | 'image'

export interface BookEntry {
  title: string
  author?: string
  icon: {
    type: TimelineIconType
    value: string
    fallback?: string
  }
  description?: string
  date: string
  covers: BookCover[]
}

export interface GitalkConfig {
  clientID: string
  clientSecret: string
  repo: string
  owner: string
  admin: string[]
  language?: string
  perPage?: number
  pagerDirection?: 'last' | 'first'
  createIssueManually?: boolean
  distractionFreeMode?: boolean
  enableHotKey?: boolean
}

export interface AnalyticsConfig {
  vercount?: {
    enabled: boolean
  }
  umami?: {
    enabled: boolean
    websiteId: string
    serverUrl: string
  }
  google?: {
    enabled: boolean
    id: string
  }
}

export interface CommentConfig {
  enabled: boolean
  system: 'gitalk' | 'artalk' | 'waline' | 'none'
  gitalk?: GitalkConfig
}
