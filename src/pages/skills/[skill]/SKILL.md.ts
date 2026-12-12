import type { APIRoute, GetStaticPaths } from 'astro'

const skills = import.meta.glob('/.claude/skills/*/SKILL.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const nameOf = (path: string) => path.split('/').at(-2)

export const getStaticPaths: GetStaticPaths = () => Object.keys(skills).map((path) => ({ params: { skill: nameOf(path) } }))

export const GET: APIRoute = ({ params }) => {
  const body = Object.entries(skills).find(([path]) => nameOf(path) === params.skill)?.[1]
  if (body === undefined) return new Response('Not found', { status: 404 })

  return new Response(body, {
    headers: {

      'Content-Type': 'text/markdown; charset=utf-8',
    },
  })
}
