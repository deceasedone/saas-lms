import CompanionForm from "@/components/CompanionForm"
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { newCompanionPermissions } from "@/lib/actions/companion.actions"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Crown } from "lucide-react"

const NewCompanion = async () => {
  const { userId } = await auth()
  if (!userId) redirect("/sign-in")

  const canCreateCompanion = await newCompanionPermissions()

  return (
    <main className="min-h-screen bg-white p-4 sm:p-6">
      <div className="mx-auto w-full max-w-3xl">
        {canCreateCompanion ? (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-ink sm:text-4xl">Build a companion</h1>
              <p className="mt-1 text-ink/75">Choose what your tutor teaches and how they sound.</p>
            </div>
            <CompanionForm />
          </div>
        ) : (
          <div className="flex items-center justify-center min-h-[70vh]">
            <Card className="max-w-lg w-full border-ink/10 shadow-sm">
              <CardContent className="p-8 text-center space-y-6">
                <div className="relative">
                  <Image
                    src="/images/limit.svg"
                    alt="Companion limit reached"
                    width={200}
                    height={150}
                    className="mx-auto"
                  />
                  <div className="absolute -top-2 -right-2">
                    <Badge className="bg-sun text-ink border-0">
                      <Crown className="w-4 h-4 mr-1" />
                      Upgrade Required
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  <h1 className="text-3xl font-bold text-ink">You&apos;ve Reached Your Limit</h1>
                  <p className="text-ink/75 leading-relaxed">
                    You&apos;ve reached your companion limit. Upgrade to create more companions and unlock premium features.
                  </p>
                </div>

                <div className="space-y-4 pt-4">
                  <Button
                    asChild
                    size="lg"
                    className="w-full bg-coral hover:bg-coral-dark text-white font-semibold py-6"
                  >
                    <Link href="/subscription">
                      <Crown className="w-5 h-5 mr-2" />
                      Upgrade My Plan
                    </Link>
                  </Button>

                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="w-full border-ocean text-ocean hover:bg-ocean hover:text-white"
                  >
                    <Link href="/companions">Browse Companions</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </main>
  )
}

export default NewCompanion
