import React from 'react'
import { motion } from 'motion/react'
import type { ResolvedBookCover, CoverVariant } from '~/types'
import { cn } from '~/lib/utils'

interface Props {
  cover: ResolvedBookCover
  index: number
  totalCovers: number
  rotation: number
  variant: CoverVariant
  isVisible: boolean
  isClicked?: boolean
}

const coverVariants: Record<CoverVariant, string> = {
  '2x3': 'w-20 h-30',
  '3x4': 'w-[5.625rem] h-30',
  '1x1': 'w-25 h-25',
  '4x3': 'w-25 h-20',
  '9x16': 'w-25 h-40',
}

const BookCoverCard: React.FC<Props> = ({ cover, index, totalCovers, rotation, variant, isVisible, isClicked = false }) => {
  const baseZIndex = totalCovers - index

  const moveDistance = index === 0 ? 0 : 25

  return (
    <motion.div
      className={cn(
        'inline-block relative bg-white border border-gray-200 shadow-lg cursor-pointer',
        'p-1 sm:p-1.5 transition-shadow duration-300 hover:shadow-xl',
        coverVariants[variant],
        '-ml-6 sm:-ml-4 -mt-3'
      )}
      style={{
        zIndex: isClicked ? -1 : baseZIndex,
        willChange: 'transform,opacity',
      }}
      initial={'hidden'}
      animate={isClicked ? 'clicked' : isVisible ? 'show' : 'hidden'}
      variants={{
        hidden: { scale: 0, rotate: 0, x: -60, zIndex: totalCovers - index },
        show: { scale: 1, rotate: rotation, x: 0 },
        clicked: {
          scale: 1,
          rotate: rotation,
          x: 0,
          transition: { duration: 0.1 },
        },
      }}
      viewport={{ once: true }}
      transition={{
        type: 'spring',
        stiffness: 360,
        damping: 20,
        delay: index * 0.05,
        duration: 0.8,
      }}
      whileHover={
        isClicked
          ? {}
          : {

              x: moveDistance,
              scale: 1.2,
              rotate: 0,
              transition: {
                type: 'tween',
                stiffness: 1360,
                damping: 20,
                duration: 0.1,
              },
            }
      }
    >
      <div className="w-full h-full bg-gray-100 overflow-hidden">
        <img
          src={cover.thumb}
          width={cover.thumbWidth}
          height={cover.thumbHeight}
          className="w-full h-full object-cover"
          loading="lazy"
          decoding="async"
          alt={cover.alt}
        />
      </div>
    </motion.div>
  )
}

export default BookCoverCard
