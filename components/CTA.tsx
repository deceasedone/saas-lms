import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"

const CTA = () => {
  return (
    <section className="rounded-2xl bg-sun/30 p-6 text-center sm:p-8">
      <h2 className="text-2xl font-bold text-balance text-ink">Can&apos;t find the right tutor?</h2>
      <p className="mt-2 text-ink/80">Choose a subject, a topic and a voice, and build your own.</p>
      <Image src="/images/cta.svg" alt="" width={280} height={180} className="mx-auto my-6 h-auto max-w-full" />
      <Button asChild size="lg" className="w-full bg-coral font-semibold text-white hover:bg-coral-dark">
        <Link href="/companions/new">Build a companion</Link>
      </Button>
    </section>
  )
}

export default CTA
