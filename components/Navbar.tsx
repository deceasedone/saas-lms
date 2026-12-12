import Link from "next/link"
import { SignInButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs"
import NavItems from "@/components/NavItems"
import { Button } from "@/components/ui/button"
import { Brain } from "lucide-react"

const Navbar = () => {
  return (
    <nav className="sticky top-0 z-50 border-b border-ink/10 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
        <Link href="/" aria-label="LearnAI" className="flex shrink-0 items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-r from-coral to-sun">
            <Brain className="size-5 text-white" />
          </div>
          <span className="text-xl font-bold text-ink max-sm:hidden">LearnAI</span>
        </Link>

        <div className="flex items-center gap-2 md:gap-5">
          <NavItems />
          <SignedOut>
            <SignInButton>
              <Button className="bg-coral font-semibold text-white hover:bg-coral-dark">Sign in</Button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <UserButton appearance={{ elements: { avatarBox: "w-9 h-9" } }} />
          </SignedIn>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
