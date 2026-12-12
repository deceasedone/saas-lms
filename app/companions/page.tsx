import { getAllCompanions } from "@/lib/actions/companion.actions"
import CompanionCard from "@/components/CompanionCard"
import { getSubjectColor } from "@/lib/utils"
import SearchInput from "@/components/SearchInput"
import SubjectFilter from "@/components/SubjectFilter"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface SearchParams {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

const CompanionsLibrary = async ({ searchParams }: SearchParams) => {
  const filters = await searchParams
  const subject = filters.subject ? filters.subject : ""
  const topic = filters.topic ? filters.topic : ""

  const companions = await getAllCompanions({ subject, topic, limit: 60 })

  return (
    <main className="min-h-screen bg-white p-4 sm:p-6">
      <div className="mx-auto w-full max-w-7xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div>
            <h1 className="text-3xl font-bold text-ink sm:text-4xl">Companion library</h1>
            <p className="mt-1 text-ink/75">
              {companions.length === 1 ? "1 companion" : `${companions.length} companions`}
            </p>
          </div>

          <div className="flex w-full flex-wrap gap-3 sm:w-auto">
            <SearchInput />
            <SubjectFilter />
          </div>
        </div>

        {/* Companions Grid */}
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {companions.map((companion) => (
            <CompanionCard key={companion.id} {...companion} color={getSubjectColor(companion.subject)} />
          ))}
        </section>

        {/* Empty State */}
        {companions.length === 0 && (
          <div className="rounded-xl border border-dashed border-ink/20 px-6 py-16 text-center">
            <h2 className="text-xl font-bold text-ink">No companions match</h2>
            <p className="mt-1 mb-5 text-ink/75">Try a different word or subject, or build the one you need.</p>
            <Button asChild className="bg-coral font-semibold text-white hover:bg-coral-dark">
              <Link href="/companions/new">Build a companion</Link>
            </Button>
          </div>
        )}
      </div>
    </main>
  )
}

export default CompanionsLibrary
