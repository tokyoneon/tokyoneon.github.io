import React from 'react'
import { motion, useInView } from 'motion/react'
import type { ResolvedBookCover } from '~/types'
import { cn } from '~/lib/utils'
import BookCoverCard from './BookCoverCard'
import BookCoverModal from './BookCoverModal'

interface Props {
  covers: ResolvedBookCover[]
  title: string
  author?: string
  description?: string
  className?: string
}

const generateRotations = (count: number) => Array.from({ length: count }, () => Math.random() * 20 - 10)

const BookCoverStack: React.FC<Props> = ({ covers, title, author, description, className }) => {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true, amount: 0.4 })
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [shouldRenderModal, setShouldRenderModal] = React.useState(false)
  const [selectedCoverIndex, setSelectedCoverIndex] = React.useState(0)
  const [clickedCoverIndex, setClickedCoverIndex] = React.useState<number | null>(null)
  const openTimerRef = React.useRef<number | null>(null)
  const closeTimerRef = React.useRef<number | null>(null)

  const coverRotations = React.useMemo(() => generateRotations(covers.length), [covers.length])

  const handleCoverClick = (index: number) => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }

    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }

    setShouldRenderModal(true)
    setClickedCoverIndex(index)
    setSelectedCoverIndex(index)

    openTimerRef.current = window.setTimeout(() => {
      setIsModalOpen(true)
      openTimerRef.current = null
    }, 50)
  }

  const handleModalClose = () => {
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }

    setIsModalOpen(false)

    closeTimerRef.current = window.setTimeout(() => {
      setClickedCoverIndex(null)
      setShouldRenderModal(false)
      closeTimerRef.current = null
    }, 200)
  }

  React.useEffect(() => {
    return () => {
      if (openTimerRef.current) {
        window.clearTimeout(openTimerRef.current)
      }

      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current)
      }
    }
  }, [])

  return (
    <>
      <motion.div ref={ref} className={cn('relative perspective-1000 ml-4 flex flex-wrap items-center ', className)}>
        {covers.map((cover, index) => (
          <div key={cover.thumb} onClick={() => handleCoverClick(index)}>
            <BookCoverCard
              cover={cover}
              index={index}
              totalCovers={covers.length}
              rotation={coverRotations[index]}
              variant={cover.variant}
              isVisible={isInView}
              isClicked={clickedCoverIndex === index}
            />
          </div>
        ))}
      </motion.div>

      {shouldRenderModal && (
        <BookCoverModal
          covers={covers}
          title={title}
          author={author}
          description={description}
          isOpen={isModalOpen}
          onClose={handleModalClose}
          initialIndex={selectedCoverIndex}
        />
      )}
    </>
  )
}

export default BookCoverStack
