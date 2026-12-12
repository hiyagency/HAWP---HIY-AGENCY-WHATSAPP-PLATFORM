import Link from "next/link";
import { ArrowRight, Bot, Megaphone, MessagesSquare, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { HawpWordmark } from "@/components/brand";
import { ModeToggle } from "@/components/mode-toggle";

const features = [
  {
    icon: MessagesSquare,
    title: "Shared team inbox",
    body: "Every WhatsApp conversation in one place, in real time, with assignment and notes.",
  },
  {
    icon: Megaphone,
    title: "Broadcast campaigns",
    body: "Compliant, template-based campaigns with scheduling, delivery reports and opt-out handling.",
  },
  {
    icon: Bot,
    title: "AI chatbot",
    body: "Answer enquiries 24/7 in Hindi, English and Hinglish, with human handover built in.",
  },
  {
    icon: Users,
    title: "Contacts & CRM",
    body: "A real contact database with tags, custom fields, lead stages and a sales pipeline.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <HawpWordmark showTagline />
        <div className="flex items-center gap-2">
          <ModeToggle />
          <Button variant="ghost" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild>
            <Link href="/signup">Get started</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6">
        <section className="flex flex-col items-start gap-6 py-20 md:py-28">
          <span className="bg-accent text-accent-foreground inline-flex items-center rounded-full px-3 py-1 text-xs font-medium">
            Built on the official WhatsApp Cloud API
          </span>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance md:text-6xl">
            WhatsApp marketing, CRM and AI — under your own brand.
          </h1>
          <p className="text-muted-foreground max-w-2xl text-lg text-pretty">
            HAWP is HIY Agency&rsquo;s platform for running compliant WhatsApp
            campaigns, managing customer conversations, and deploying AI
            assistants — with every client&rsquo;s data securely isolated.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button size="lg" asChild>
              <Link href="/signup">
                Get started <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
          </div>
        </section>

        <section className="grid gap-4 pb-24 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-card flex flex-col gap-3 rounded-xl border p-5"
            >
              <div className="bg-accent text-accent-foreground flex size-9 items-center justify-center rounded-lg">
                <f.icon className="size-5" />
              </div>
              <h3 className="font-medium">{f.title}</h3>
              <p className="text-muted-foreground text-sm text-pretty">{f.body}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t">
        <div className="text-muted-foreground mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 text-sm">
          <span>&copy; {new Date().getFullYear()} HIY Agency</span>
          <span>whatsapp.hiy.agency</span>
        </div>
      </footer>
    </div>
  );
}
