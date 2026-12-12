import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { getUserCompanions, getUserSessions, getBookmarkedCompanions } from "@/lib/actions/companion.actions"
import Image from "next/image"
import CompanionsList from "@/components/CompanionsList"

// getUserSessions returns the latest lessons only, up to this many.
const RECENT_LESSONS = 10

const Profile = async () => {
  const user = await currentUser()

  if (!user) redirect("/sign-in")

  const [companions, recentLessons, bookmarks] = await Promise.all([
    getUserCompanions(),
    getUserSessions(RECENT_LESSONS),
    getBookmarkedCompanions(),
  ])

  const sections = [
    { id: "recent", title: "Recent lessons", companions: recentLessons, empty: "You haven't taken a lesson yet." },
    { id: "bookmarks", title: "Bookmarks", companions: bookmarks, empty: "Bookmark a companion to find it here." },
    { id: "companions", title: "My companions", companions, empty: "You haven't built a companion yet." },
  ]

  const stats = [
    {
      label: "Lessons",
      value: recentLessons.length === RECENT_LESSONS ? `${RECENT_LESSONS}+` : recentLessons.length,
    },
    { label: "Companions built", value: companions.length },
  ]

  return (
    <main className="min-h-screen bg-white p-4 sm:p-6">
      <div className="mx-auto w-full max-w-4xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-6">
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <Image
              src={user.imageUrl || "/placeholder.svg"}
              alt=""
              width={88}
              height={88}
              className="size-16 shrink-0 rounded-2xl sm:size-22"
            />
            <div className="min-w-0">
              <h1 className="text-3xl font-bold break-words text-ink sm:text-4xl">
                {user.firstName} {user.lastName}
              </h1>
              <p className="truncate text-ink/75">{user.emailAddresses[0].emailAddress}</p>
            </div>
          </div>

          <dl className="flex gap-8">
            {stats.map(({ label, value }) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-sm text-ink/75">{label}</dt>
                <dd className="text-3xl font-bold text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </header>

        <Accordion type="multiple" defaultValue={["recent"]} className="border-t border-ink/10">
          {sections.map(({ id, title, companions, empty }) => (
            <AccordionItem key={id} value={id} className="border-ink/10">
              <AccordionTrigger className="py-5 text-xl font-bold text-ink hover:no-underline">
                <span>
                  {title} <span className="ml-1 font-normal text-ink/75">{companions.length}</span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-6 text-base">
                <CompanionsList companions={companions} empty={empty} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </main>
  )
}

export default Profile
