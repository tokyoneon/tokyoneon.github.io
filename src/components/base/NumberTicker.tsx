import { cn } from '~/lib/utils'
import { animate, motion, useMotionValue } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { getGithubFollowers, getGithubRepoStats } from '~/lib/github'

interface NumberTickerProps {
  value: number
  direction?: 'up' | 'down'
  className?: string
  label?: string
  delay?: number
  play?: boolean
  githubUser?: string
  githubRepo?: string
  githubType?: 'stars' | 'forks'
}

const ANIMATION_DURATION = 4

export default function NumberTicker({
  value: initialValue,
  direction = 'up',
  delay = 0,
  className,
  label,
  play = true,
  githubUser,
  githubRepo,
  githubType,
}: NumberTickerProps) {
  const [value, setValue] = useState(initialValue)
  const ref = useRef<HTMLSpanElement>(null)
  const motionValue = useMotionValue(direction === 'down' ? value : 0)

  useEffect(() => {
    let isMounted = true

    const fetchData = async () => {
      if (githubUser) {
        const followers = await getGithubFollowers(githubUser)
        if (isMounted && followers !== undefined) setValue(followers)
      } else if (githubRepo && githubType) {
        const parts = githubRepo.split('/')
        if (parts.length === 2) {
          const stats = await getGithubRepoStats(parts[0], parts[1])
          if (isMounted && stats) {
            setValue(githubType === 'stars' ? stats.stars : stats.forks)
          }
        }
      }
    }

    fetchData()

    return () => {
      isMounted = false
    }
  }, [githubUser, githubRepo, githubType])

  useEffect(() => {
    if (!play) return

    let controls: { stop: () => void } | undefined
    const timer = setTimeout(() => {

      controls = animate(motionValue, direction === 'down' ? 0 : value, {
        duration: ANIMATION_DURATION,
        ease: 'easeOut',
      })
    }, delay * 1000)

    return () => {
      clearTimeout(timer)
      controls?.stop()
    }
  }, [motionValue, play, delay, value, direction])

  useEffect(() => {
    if (ref.current) {
      ref.current.textContent = `${Intl.NumberFormat('en-US').format(direction === 'down' ? value : 0)} ${label ? label : ''}`
    }
  }, [])

  useEffect(() => {
    const unsubscribe = motionValue.on('change', (latest) => {
      if (ref.current) {
        ref.current.textContent = `${Intl.NumberFormat('en-US').format(Number.parseInt(latest.toFixed(0)))} ${label ? label : ''}`
      }
    })

    return () => unsubscribe()
  }, [motionValue, label])

  return <motion.span className={cn('inline-block tabular-nums', className)} ref={ref} />
}
