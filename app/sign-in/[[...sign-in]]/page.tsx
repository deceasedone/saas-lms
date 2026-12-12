import { SignIn } from "@clerk/nextjs"

export default function Page() {
  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-white p-4">
      <SignIn
        appearance={{
          elements: {
            formButtonPrimary: "bg-coral hover:bg-coral-dark text-white font-semibold",
            headerTitle: "text-ink text-2xl font-bold",
            headerSubtitle: "text-ink/75",
            footerActionLink: "text-ocean hover:text-ocean-dark",
          },
        }}
      />
    </main>
  )
}
