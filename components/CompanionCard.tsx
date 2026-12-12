"use client"

import type React from "react"

import { removeBookmark, addBookmark } from "@/lib/actions/companion.actions"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Clock, Bookmark, BookmarkCheck } from "lucide-react"
import { useState } from "react"

interface CompanionCardProps {
  id: string
  name: string
  topic: string
  subject: string
  duration: number
  color: string
  bookmarked: boolean
}

const CompanionCard = ({ id, name, topic, subject, duration, color, bookmarked }: CompanionCardProps) => {
  const pathname = usePathname()
  const [isBookmarked, setIsBookmarked] = useState(bookmarked)
  const [isBookmarking, setIsBookmarking] = useState(false)

  const handleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    setIsBookmarking(true)
    try {
      if (isBookmarked) {
        await removeBookmark(id, pathname)
      } else {
        await addBookmark(id, pathname)
      }
      setIsBookmarked(!isBookmarked)
    } catch (error) {
      console.error("Error toggling bookmark:", error)
    } finally {
      setIsBookmarking(false)
    }
  }

  return (
    <Card className="flex h-full w-full flex-col border-ink/10 py-0 shadow-sm transition-shadow hover:shadow-md">
      <CardContent className="flex h-full flex-col p-5">
        <div className="flex items-start justify-between">
          <div
            className="flex size-14 items-center justify-center rounded-2xl"
            style={{ backgroundColor: color }}
          >
            <Image src={`/icons/${subject}.svg`} alt="" width={28} height={28} />
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBookmark}
            disabled={isBookmarking}
            aria-pressed={isBookmarked}
            aria-label={isBookmarked ? `Remove bookmark from ${name}` : `Bookmark ${name}`}
            className="hover:bg-blush/25"
          >
            {isBookmarked ? (
              <BookmarkCheck className="size-5 text-coral" />
            ) : (
              <Bookmark className="size-5 text-ink/75" />
            )}
          </Button>
        </div>

        <h3 className="mt-4 line-clamp-2 text-xl font-bold text-ink">{name}</h3>
        <p className="mt-1 line-clamp-2 text-ink/75">{topic}</p>

        <div className="mt-auto flex items-center justify-between pt-5 pb-4 text-sm text-ink/75">
          <Badge className="border-0 text-ink capitalize" style={{ backgroundColor: color }}>
            {subject}
          </Badge>
          <span className="flex items-center gap-1.5">
            <Clock className="size-4" />
            {duration} min
          </span>
        </div>

        <Button asChild className="w-full bg-coral font-semibold text-white hover:bg-coral-dark">
          <Link href={`/companions/${id}`}>Open lesson</Link>
        </Button>
      </CardContent>
    </Card>
  )
}

export default CompanionCard
