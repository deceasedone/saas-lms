"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { Input } from "@/components/ui/input"
import { Search, X } from "lucide-react"
import { searchUrl } from "@/lib/search"
import { Button } from "@/components/ui/button"

const topicIn = (search: string) => new URLSearchParams(search).get("topic") ?? ""

const SearchInput = () => {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [searchQuery, setSearchQuery] = useState(topicIn(searchParams.toString()))
  const pendingSearch = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    // Keep the box in step with the browser's Back and Forward buttons.
    const onHistoryChange = () => {
      clearTimeout(pendingSearch.current)
      setSearchQuery(topicIn(window.location.search))
    }

    window.addEventListener("popstate", onHistoryChange)
    return () => {
      clearTimeout(pendingSearch.current)
      window.removeEventListener("popstate", onHistoryChange)
    }
  }, [])

  const handleChange = (value: string) => {
    setSearchQuery(value)
    clearTimeout(pendingSearch.current)
    pendingSearch.current = setTimeout(() => {
      const url = searchUrl(pathname, window.location.search, "topic", value.trim())
      if (url) router.push(url, { scroll: false })
    }, 500)
  }

  return (
    <div className="relative w-full sm:w-72">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-ink/75" />
        <Input
          placeholder="Search companions"
          aria-label="Search companions"
          value={searchQuery}
          onChange={(e) => handleChange(e.target.value)}
          className="pl-10 pr-10 border-blush/50 focus:border-ocean focus:ring-ocean/20 bg-white/90 text-ink placeholder:text-ink/75 h-12"
        />
        {searchQuery && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleChange("")}
            aria-label="Clear search"
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 hover:bg-blush/20"
          >
            <X className="w-4 h-4 text-ink/75" />
          </Button>
        )}
      </div>
    </div>
  )
}

export default SearchInput
