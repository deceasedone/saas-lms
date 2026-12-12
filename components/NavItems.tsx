"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { CreditCard, Home, Map, Users } from "lucide-react"

const navItems = [
  { label: "Home", href: "/Home", icon: Home },
  { label: "Companions", href: "/companions", icon: Users },
  { label: "My Journey", href: "/my-journey", icon: Map },
  { label: "Subscription", href: "/subscription", icon: CreditCard },
]

const NavItems = () => {
  const pathname = usePathname()

  return (
    <ul className="flex items-center gap-0.5 md:gap-2">
      {navItems.map(({ label, href, icon: Icon }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`)
        return (
          <li key={label}>
            <Link
              href={href}
              aria-label={label}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-lg p-2.5 font-medium transition-colors hover:bg-blush/20 md:px-3 md:py-2",
                isActive ? "bg-blush/25 text-coral" : "text-ink",
              )}
            >
              <Icon className="size-5 md:size-4" />
              <span className="max-md:hidden">{label}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export default NavItems
