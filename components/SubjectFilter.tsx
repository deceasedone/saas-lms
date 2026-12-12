"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { subjects } from "@/constants"
import { searchUrl } from "@/lib/search"
import { cn } from "@/lib/utils"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Filter } from "lucide-react"

const SubjectFilter = () => {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const subject = searchParams.get("subject") ?? ""

  const handleChange = (value: string) => {
    const url = searchUrl(pathname, searchParams.toString(), "subject", value === "all" ? "" : value)
    if (url) router.push(url, { scroll: false })
  }

  return (
    <div className="w-full sm:w-auto">
      <Select onValueChange={handleChange} value={subject}>
        <SelectTrigger aria-label="Filter by subject" className={cn("w-full min-w-40 data-[size=default]:h-12 border-blush/50 focus:border-ocean focus:ring-ocean/20 bg-white/90 text-ink h-12", subject && "capitalize")}>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-ink/75" />
            <SelectValue placeholder="All subjects" />
          </div>
        </SelectTrigger>
        <SelectContent className="bg-white border-blush/30">
          <SelectItem value="all" className="hover:bg-blush/10 focus:bg-blush/20 text-ink font-medium">
            All subjects
          </SelectItem>
          {subjects.map((subject) => (
            <SelectItem
              key={subject}
              value={subject}
              className="capitalize hover:bg-blush/10 focus:bg-blush/20 text-ink"
            >
              {subject}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export default SubjectFilter
