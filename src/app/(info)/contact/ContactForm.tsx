"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Loader2, Send } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { simulateRequest } from "@/lib/mock-booking"

const schema = z.object({
  name: z.string().trim().min(2, "Ismingizni kiriting"),
  email: z.string().trim().email("Elektron pochta manzili noto‘g‘ri"),
  message: z.string().trim().min(10, "Xabar kamida 10 belgidan iborat bo‘lsin").max(1000, "Xabar juda uzun"),
})
type Values = z.infer<typeof schema>

export function ContactForm() {
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", message: "" } })
  const { errors, isSubmitting } = form.formState

  return (
    <form
      noValidate
      className="mt-6 grid gap-5 sm:grid-cols-2"
      onSubmit={form.handleSubmit(async () => {
        await simulateRequest(700)
        toast.success("Xabaringiz yuborildi (demo)")
        form.reset()
      })}
    >
      <div>
        <label htmlFor="c-name" className="mb-2 block text-sm font-medium">
          Ism
        </label>
        <Input id="c-name" autoComplete="name" aria-invalid={!!errors.name || undefined} {...form.register("name")} />
        {errors.name && <p className="mt-1.5 text-sm text-error">{errors.name.message}</p>}
      </div>
      <div>
        <label htmlFor="c-email" className="mb-2 block text-sm font-medium">
          Elektron pochta
        </label>
        <Input
          id="c-email"
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email || undefined}
          {...form.register("email")}
        />
        {errors.email && <p className="mt-1.5 text-sm text-error">{errors.email.message}</p>}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="c-message" className="mb-2 block text-sm font-medium">
          Xabar
        </label>
        <Textarea id="c-message" rows={5} aria-invalid={!!errors.message || undefined} {...form.register("message")} />
        {errors.message && <p className="mt-1.5 text-sm text-error">{errors.message.message}</p>}
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />}
          Yuborish
        </Button>
      </div>
    </form>
  )
}
