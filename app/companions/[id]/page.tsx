import { getCompanion } from "@/lib/actions/companion.actions"
import { currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { getSubjectColor } from "@/lib/utils"
import Image from "next/image"
import CompanionComponent from "@/components/CompanionComponent"

// Writing notes or a quiz can take two attempts of 25 seconds each.
export const maxDuration = 60

interface CompanionSessionPageProps {
  params: Promise<{ id: string }>
}

const CompanionSession = async ({ params }: CompanionSessionPageProps) => {
  const { id } = await params
  const user = await currentUser()
  if (!user) redirect("/sign-in")

  const companion = await getCompanion(id)
  if (!companion) redirect("/companions")

  const { name, subject, topic, duration } = companion

  return (
    <main className="min-h-screen bg-white p-4 sm:p-6">
      <div className="mx-auto w-full max-w-5xl space-y-8">
        <header className="flex items-center gap-4 sm:gap-5">
          <div
            className="flex size-16 shrink-0 items-center justify-center rounded-2xl sm:size-20"
            style={{ backgroundColor: getSubjectColor(subject) }}
          >
            <Image src={`/icons/${subject}.svg`} alt="" width={36} height={36} />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">{name}</h1>
            <p className="text-ink/80 sm:text-lg">{topic}</p>
            <p className="mt-1 text-sm text-ink/75">
              <span className="capitalize">{subject}</span>, up to {duration} {duration === 1 ? "minute" : "minutes"}
            </p>
          </div>
        </header>

        <CompanionComponent {...companion} companionId={id} userName={user.firstName!} />
      </div>
    </main>
  )
}

export default CompanionSession
