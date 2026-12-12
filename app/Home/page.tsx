export const dynamic = "force-dynamic"

import CompanionCard from "@/components/CompanionCard"
import CompanionsList from "@/components/CompanionsList"
import CTA from "@/components/CTA"
import { getAllCompanions, getUserSessions } from "@/lib/actions/companion.actions"
import { getSubjectColor } from "@/lib/utils"
import Link from "next/link"

const Page = async () => {
  const companions = await getAllCompanions({ limit: 3 })
  const recentSessions = await getUserSessions(10)
  // The same companion is often used several times in a row.
  const recentCompanions = [...new Map(recentSessions.map((companion) => [companion.id, companion])).values()]

  return (
    <main className="min-h-screen bg-white p-4 sm:p-6">
      <div className="mx-auto w-full max-w-7xl space-y-12">
        <section>
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h1 className="text-3xl font-bold text-ink sm:text-4xl">Companions to try</h1>
            <Link href="/companions" className="font-medium text-ocean underline underline-offset-4">
              See all companions
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {companions.map((companion) => (
              <CompanionCard key={companion.id} {...companion} color={getSubjectColor(companion.subject)} />
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          <section className="lg:col-span-2">
            <h2 className="mb-4 text-2xl font-bold text-ink">Your recent lessons</h2>
            <CompanionsList companions={recentCompanions} empty="Lessons you take will show up here." />
          </section>
          <CTA />
        </div>
      </div>
    </main>
  )
}

export default Page
