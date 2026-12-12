import { PricingTable } from "@clerk/nextjs"

const Subscription = () => {
  return (
    <main className="min-h-screen bg-white p-4 sm:p-6">
      <div className="mx-auto w-full max-w-5xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-ink sm:text-4xl">Choose your plan</h1>
          <p className="mt-1 text-ink/75">Your plan sets how many companions you can build.</p>
        </div>

        <PricingTable
          appearance={{
            elements: {
              cardBox: "border border-ink/10 rounded-xl shadow-sm",
              badge: "bg-sun text-ink",
              button: "bg-coral hover:bg-coral-dark text-white font-semibold",
              price: "text-ink",
              title: "text-ink font-bold",
              description: "text-ink/75",
            },
          }}
        />
      </div>
    </main>
  )
}

export default Subscription
