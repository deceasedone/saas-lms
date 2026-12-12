"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import type { z } from "zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { subjects } from "@/constants"
import { Textarea } from "@/components/ui/textarea"
import { createCompanion } from "@/lib/actions/companion.actions"
import { companionSchema } from "@/lib/validation"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Loader2, Sparkles, User, Clock, Mic, Palette } from "lucide-react"

const CompanionForm = () => {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const form = useForm<z.infer<typeof companionSchema>>({
    resolver: zodResolver(companionSchema),
    defaultValues: {
      name: "",
      subject: "",
      topic: "",
      voice: "",
      style: "",
      duration: 15,
    },
  })

  const onSubmit = async (values: z.infer<typeof companionSchema>) => {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const result = await createCompanion(values)

      if (result.ok) {
        // Keep the button disabled while the new page loads.
        router.push(`/companions/${result.id}`)
        return
      }
      setSubmitError(result.error)
    } catch (error) {
      console.error("Error creating companion:", error)
      setSubmitError("We couldn't create your companion. Please try again.")
    }
    setIsSubmitting(false)
  }

  return (
    <div className="space-y-8">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Information Section */}
          <Card className="border-ink/10 py-0 shadow-none">
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 shrink-0 bg-blush/40 rounded-lg flex items-center justify-center">
                  <User className="w-4 h-4 text-ink" />
                </div>
                <h3 className="text-xl font-semibold text-ink">Basic Information</h3>
              </div>

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-ink font-medium">Companion Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter a friendly name for your AI tutor"
                        {...field}
                        className="border-blush/50 focus:border-ocean focus:ring-ocean/20 bg-white/90 text-ink placeholder:text-ink/75"
                      />
                    </FormControl>
                    <FormDescription className="text-ink/75">
                      Choose a memorable name that reflects your companion&apos;s personality
                    </FormDescription>
                    <FormMessage className="text-coral" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-ink font-medium">Subject</FormLabel>
                    <FormControl>
                      <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                        <SelectTrigger className={cn("w-full border-blush/50 focus:border-ocean focus:ring-ocean/20 bg-white/90 text-ink", field.value && "capitalize")}>
                          <SelectValue placeholder="Select the subject area" />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-blush/30">
                          {subjects.map((subject) => (
                            <SelectItem
                              value={subject}
                              key={subject}
                              className="capitalize hover:bg-blush/10 focus:bg-blush/20 text-ink"
                            >
                              {subject}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormDescription className="text-ink/75">
                      Select the primary subject your companion will teach
                    </FormDescription>
                    <FormMessage className="text-coral" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-ink font-medium">Learning Focus</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Derivatives & Integrals, Photosynthesis, World War II..."
                        {...field}
                        className="border-blush/50 focus:border-ocean focus:ring-ocean/20 bg-white/90 text-ink placeholder:text-ink/75 min-h-[100px]"
                      />
                    </FormControl>
                    <FormDescription className="text-ink/75">
                      Describe the specific topics or concepts your companion should help with
                    </FormDescription>
                    <FormMessage className="text-coral" />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Personality & Voice Section */}
          <Card className="border-ink/10 py-0 shadow-none">
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 shrink-0 bg-blush/40 rounded-lg flex items-center justify-center">
                  <Palette className="w-4 h-4 text-ink" />
                </div>
                <h3 className="text-xl font-semibold text-ink">Personality & Voice</h3>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="voice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-ink font-medium flex items-center gap-2">
                        <Mic className="w-4 h-4" />
                        Voice Type
                      </FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                          <SelectTrigger className="w-full border-blush/50 focus:border-ocean focus:ring-ocean/20 bg-white/90 text-ink">
                            <SelectValue placeholder="Select voice preference" />
                          </SelectTrigger>
                          <SelectContent className="bg-white border-blush/30">
                            <SelectItem
                              value="male"
                              className="hover:bg-blush/10 focus:bg-blush/20 text-ink"
                            >
                              Male Voice
                            </SelectItem>
                            <SelectItem
                              value="female"
                              className="hover:bg-blush/10 focus:bg-blush/20 text-ink"
                            >
                              Female Voice
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage className="text-coral" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="style"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-ink font-medium flex items-center gap-2">
                        <Sparkles className="w-4 h-4" />
                        Teaching Style
                      </FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                          <SelectTrigger className="w-full border-blush/50 focus:border-ocean focus:ring-ocean/20 bg-white/90 text-ink">
                            <SelectValue placeholder="Select teaching approach" />
                          </SelectTrigger>
                          <SelectContent className="bg-white border-blush/30">
                            <SelectItem
                              value="formal"
                              className="hover:bg-blush/10 focus:bg-blush/20 text-ink"
                            >
                              Formal & Academic
                            </SelectItem>
                            <SelectItem
                              value="casual"
                              className="hover:bg-blush/10 focus:bg-blush/20 text-ink"
                            >
                              Casual & Friendly
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage className="text-coral" />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Session Settings Section */}
          <Card className="border-ink/10 py-0 shadow-none">
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 shrink-0 bg-blush/40 rounded-lg flex items-center justify-center">
                  <Clock className="w-4 h-4 text-ink" />
                </div>
                <h3 className="text-xl font-semibold text-ink">Session Settings</h3>
              </div>

              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-ink font-medium">Estimated Session Duration</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="number"
                          placeholder="15"
                          {...field}
                          className="border-blush/50 focus:border-ocean focus:ring-ocean/20 bg-white/90 text-ink pr-16"
                        />
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-ink/75 text-sm">
                          minutes
                        </div>
                      </div>
                    </FormControl>
                    <FormDescription className="text-ink/75">
                      Recommended duration for effective learning sessions (5-60 minutes)
                    </FormDescription>
                    <FormMessage className="text-coral" />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {submitError && (
            <p role="alert" className="text-center font-medium text-coral">
              {submitError}
            </p>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-coral hover:bg-coral-dark text-white font-semibold py-6 text-lg transition-all duration-200"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Building your companion
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Build companion
              </>
            )}
          </Button>
        </form>
      </Form>
    </div>
  )
}

export default CompanionForm
