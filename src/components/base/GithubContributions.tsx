'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '~/lib/utils'
import Tooltip, { TooltipProvider } from './Tooltip.tsx'

interface Contribution {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

interface Response {
  total: {
    [year: number]: number
    [year: string]: number
  }
  contributions: Array<Contribution>
}

interface ErrorData {
  error: string
}

interface Props {
  username: string
  tooltipEnabled: boolean
}

function generatePlaceholderContributions(): Response {
  const contributions = Array.from(
    { length: 371 },
    (_, index): Contribution => ({
      date: new Date(Date.now() - (371 - index) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      count: 0,
      level: 0,
    })
  )

  return {
    contributions,
    total: {
      lastYear: 0,
    },
  }
}

async function fetchContributions(username: string): Promise<Response> {
  const response = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`)
  const data: Response | ErrorData = await response.json()

  if (!response.ok) {
    throw Error(`Fetching GitHub contribution data for "${username}" failed: ${(data as ErrorData).error}`)
  }

  return data as Response
}

const ANIMATION_DURATION = 2.5

export default function GithubContributions({ username, tooltipEnabled }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)

  const [data, setData] = useState<Response>(generatePlaceholderContributions())

  const [loaded, setLoaded] = useState(false)

  const scrollToRight = useCallback(() => {
    if (containerRef.current) {
      containerRef.current.scrollLeft = containerRef.current.scrollWidth
    }
  }, [])

  const fetchData = useCallback(() => {
    fetchContributions(username)
      .then((response) => {
        setData(response)
        setLoaded(true)
        scrollToRight()
      })
      .catch(() => {

      })
  }, [username, scrollToRight])

  useEffect(fetchData, [fetchData])

  const weeks = data.contributions.reduce<Contribution[][]>((acc, day, index) => {
    const weekIndex = Math.floor(index / 7)
    if (!acc[weekIndex]) {
      acc[weekIndex] = []
    }
    acc[weekIndex].push(day)
    return acc
  }, [])

  const totalCells = data.contributions.length
  const lastIndex = Math.max(totalCells - 1, 1)
  const CELL_FADE = ANIMATION_DURATION * 0.12
  const staggerSpan = ANIMATION_DURATION - CELL_FADE

  return (
    <TooltipProvider>
      <style>{`
        @keyframes gh-heatmap-cell-in {
          from { opacity: 0; transform: scale(0.35); }
          to   { opacity: 1; transform: scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-gh-cell] { animation: none !important; opacity: 1 !important; transform: none !important; }
        }
      `}</style>
      <div
        ref={containerRef}
        className={cn(
          'grid grid-flow-col gap-1 overflow-x-auto py-2 px-2 max-md:px-0 scroll-smooth',

          'max-md:[&>div:nth-last-child(n+27)]:hidden'
        )}
      >
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="grid grid-rows-7 gap-1">
            {week.map((contribution, dayIndex) => {
              const { date, count } = contribution
              const flatIndex = weekIndex * 7 + dayIndex
              const formattedDate = new Date(date).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })

              const tooltipContent = `${formattedDate} — ${
                count === 1 ? '1 contribution 💤' : count === 0 ? 'Rest day 🪴' : `${count} contributions`
              }`

              return (
                <Tooltip key={dayIndex} content={tooltipContent} disabled={!tooltipEnabled || !loaded}>
                  <div
                    data-gh-cell
                    style={
                      loaded
                        ? {
                            animationName: 'gh-heatmap-cell-in',
                            animationDuration: `${CELL_FADE}s`,
                            animationTimingFunction: 'ease-out',
                            animationDelay: `${(flatIndex / lastIndex) * staggerSpan}s`,
                            animationFillMode: 'both',
                          }
                        :

                          { opacity: 0 }
                    }
                    className={cn(
                      'size-2 relative transition-colors duration-500 rounded-[1px]',
                      count === 0
                        ? 'bg-zinc-200/70 dark:bg-zinc-900'
                        : count < 5
                          ? 'bg-zinc-400/70 dark:bg-zinc-700'
                          : count < 10
                            ? 'bg-zinc-500'
                            : 'bg-zinc-900 dark:bg-zinc-50'
                    )}
                  />
                </Tooltip>
              )
            })}
          </div>
        ))}
      </div>
    </TooltipProvider>
  )
}
