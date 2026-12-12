import { Badge } from "@/components/ui/badge"
import { cn, getSubjectColor } from "@/lib/utils"
import Link from "next/link"
import Image from "next/image"

interface CompanionsListProps {
  companions: Companion[]
  empty: string
  classNames?: string
}

const CompanionsList = ({ companions, empty, classNames }: CompanionsListProps) => {
  if (companions.length === 0) {
    return (
      <p className={cn("rounded-xl border border-dashed border-ink/20 px-6 py-10 text-center text-ink/75", classNames)}>
        {empty}{" "}
        <Link href="/companions" className="font-medium text-ocean underline underline-offset-4">
          Browse companions
        </Link>
      </p>
    )
  }

  return (
    <ul className={cn("divide-y divide-ink/10 overflow-hidden rounded-xl border border-ink/10 bg-white", classNames)}>
      {companions.map(({ id, subject, name, topic, duration }, index) => (
        <li key={`${id}-${index}`}>
          <Link
            href={`/companions/${id}`}
            className="flex items-center gap-4 p-4 transition-colors hover:bg-blush/10 focus-visible:bg-blush/15"
          >
            <div
              className="flex size-12 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: getSubjectColor(subject) }}
            >
              <Image src={`/icons/${subject}.svg`} alt="" width={24} height={24} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="truncate text-lg font-bold text-ink">{name}</h3>
              <p className="line-clamp-2 text-ink/75">{topic}</p>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <Badge
                className="border-0 text-ink capitalize max-sm:hidden"
                style={{ backgroundColor: getSubjectColor(subject) }}
              >
                {subject}
              </Badge>
              <span className="text-sm text-ink/75">{duration} min</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default CompanionsList
