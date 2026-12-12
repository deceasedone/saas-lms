import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { subjects } from "@/constants"
import { getSubjectColor } from "@/lib/utils"

const steps = [
  {
    title: "Choose a companion",
    text: "Pick a tutor from the library, or build one with your own subject, topic, voice and teaching style.",
  },
  {
    title: "Talk it through",
    text: "Start a voice call. Your tutor explains one part at a time and checks that you're following.",
  },
  {
    title: "Keep what you learned",
    text: "Turn the conversation into study notes you can save as a PDF, then test yourself with a quiz.",
  },
]

// Heights of the bars that stand in for the tutor's voice.
const voice = [30, 55, 80, 45, 95, 60, 35, 75, 100, 50, 70, 40, 85, 55, 30, 65, 90, 45, 60, 35]

export default function LandingPage() {
  return (
    <>
      <main className="max-w-none gap-0 bg-white p-0 max-sm:px-0">
        <section className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <h1 className="text-5xl leading-[1.05] font-bold text-balance text-ink sm:text-6xl">
              Learn by talking it through
            </h1>
            <p className="mt-5 max-w-lg text-lg text-ink/80 sm:text-xl">
              Call an AI tutor about anything you&apos;re studying. Ask questions out loud, then leave with notes and a
              quiz from your own lesson.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 bg-coral px-6 text-base font-semibold text-white hover:bg-coral-dark">
                <Link href="/companions">Browse companions</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 border-ink/25 px-6 text-base font-semibold text-ink">
                <Link href="/companions/new">Build your own</Link>
              </Button>
            </div>
          </div>

          <figure
            className="rounded-3xl p-5 sm:p-8"
            style={{ backgroundColor: getSubjectColor("maths") }}
            aria-label="Example lesson about infinity"
          >
            <div className="flex items-center gap-3 text-ink">
              <Image src="/icons/maths.svg" alt="" width={28} height={28} />
              <span className="text-lg font-bold">Is infinity a number?</span>
            </div>

            <div aria-hidden className="my-8 flex h-24 items-center justify-between gap-1">
              {voice.map((height, i) => (
                <span
                  key={i}
                  className="w-full max-w-2 rounded-full bg-ink"
                  style={{ height: `${height}%`, animation: `voice 1.2s ease-in-out ${(i % 7) * 0.12}s infinite` }}
                />
              ))}
            </div>

            <div className="space-y-3 text-ink">
              <p className="ml-auto w-fit max-w-[85%] rounded-2xl bg-ink px-4 py-2.5 text-white">
                So what&apos;s infinity plus one?
              </p>
              <p className="w-fit max-w-[85%] rounded-2xl bg-white px-4 py-2.5">
                Still infinity. It isn&apos;t a spot on the number line, it&apos;s the idea that the line never ends. Want
                to see why?
              </p>
            </div>
          </figure>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:pb-24">
          <h2 className="mb-5 text-2xl font-bold text-ink sm:text-3xl">What are you studying?</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {subjects.map((subject) => (
              <li key={subject}>
                <Link
                  href={`/companions?subject=${subject}`}
                  className="flex h-full flex-col gap-8 rounded-2xl p-4 text-ink transition-transform hover:-translate-y-1"
                  style={{ backgroundColor: getSubjectColor(subject) }}
                >
                  <Image src={`/icons/${subject}.svg`} alt="" width={32} height={32} />
                  <span className="text-lg font-bold capitalize">{subject}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-ink text-white">
          <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
            <h2 className="text-3xl font-bold sm:text-4xl">How a lesson works</h2>
            <ol className="mt-10 grid gap-10 md:grid-cols-3">
              {steps.map(({ title, text }, i) => (
                <li key={title}>
                  <span className="text-5xl font-bold text-sun">{i + 1}</span>
                  <h3 className="mt-3 text-xl font-bold">{title}</h3>
                  <p className="mt-2 max-w-sm text-white/80">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-8 text-ink/75 sm:px-6">
        <p>LearnAI</p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/companions" className="hover:text-ink">Companions</Link>
          <Link href="/my-journey" className="hover:text-ink">My Journey</Link>
          <Link href="/subscription" className="hover:text-ink">Subscription</Link>
        </nav>
      </footer>
    </>
  )
}
