import Link from "next/link";
import {
  Wand2,
  BarChart3,
  KanbanSquare,
  ArrowRight,
  CheckCircle,
  Star,
  Calendar,
} from "lucide-react";

// ─── Logo ─────────────────────────────────────────────────────────────────────

function Logo() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="2" y="6" width="18" height="18" rx="5" fill="#5B6CFF" opacity="0.9" />
      <circle cx="20" cy="10" r="7" fill="#FF8A5B" opacity="0.85" />
      <rect x="7" y="11" width="8" height="1.5" rx="0.75" fill="white" opacity="0.9" />
      <rect x="7" y="14.5" width="10" height="1.5" rx="0.75" fill="white" opacity="0.9" />
      <rect x="7" y="18" width="6" height="1.5" rx="0.75" fill="white" opacity="0.9" />
    </svg>
  );
}

// ─── Feature cards ────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: Wand2,
    color: "text-primary",
    bg: "bg-primary/10",
    title: "Intelligent Auto-Scheduling",
    description:
      "Drop in your tasks and let StudySync build an optimized study plan around your working hours — automatically balancing urgency, difficulty, and your energy.",
  },
  {
    icon: KanbanSquare,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
    title: "Six-State Task Lifecycle",
    description:
      "Move from To Do → Scheduled → In Progress → Completed, with automatic overdue detection and one-click rescheduling so nothing slips through.",
  },
  {
    icon: BarChart3,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
    title: "Progress & Streak Analytics",
    description:
      "Weekly heatmaps, subject-wise hours, completion rates and study streaks — see exactly how productive you've been and where to improve.",
  },
];

const TESTIMONIALS = [
  {
    quote: "I went from juggling 6 courses in my head to having a clear plan every morning.",
    name: "Amara O.",
    role: "Computer Science, Year 3",
  },
  {
    quote: "The auto-scheduler alone saved me hours of planning time each week.",
    name: "Luca M.",
    role: "Engineering, Year 2",
  },
  {
    quote: "Finally an app that understands exam season without the bloat.",
    name: "Sofia K.",
    role: "Medicine, Year 1",
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-6 flex h-14 items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo />
            <span className="font-semibold text-foreground">StudySync</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Get started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative hero-gradient overflow-hidden">
        <div className="mx-auto max-w-4xl px-6 py-24 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary mb-8">
            <Star className="h-3 w-3 fill-current" />
            Purpose-built for academic success
          </div>

          <h1 className="font-serif text-5xl sm:text-6xl font-normal text-foreground leading-tight mb-6">
            Plan smarter.{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #5B6CFF, #FF8A5B)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Study calmer.
            </span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            StudySync is a smart academic planner that automatically schedules your
            tasks around your life, tracks your progress, and keeps you on top of
            deadlines — without the chaos.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-7 py-3.5 text-base font-semibold text-primary-foreground hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5"
            >
              Start planning — it&apos;s free
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-7 py-3.5 text-base font-medium text-foreground hover:bg-secondary transition-all"
            >
              See demo data
            </Link>
          </div>

          <p className="mt-5 text-xs text-muted-foreground">
            No account required · All data stays in your browser · Zero tracking
          </p>
        </div>

        {/* Decorative blobs */}
        <div
          className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, #5B6CFF, transparent)" }}
        />
        <div
          className="absolute -bottom-20 -left-20 w-[300px] h-[300px] rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, #FF8A5B, transparent)" }}
        />
      </section>

      {/* Feature cards */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="font-serif text-3xl text-foreground mb-3">
            Everything you need for academic success
          </h2>
          <p className="text-muted-foreground">
            Built around how students actually study — not how productivity gurus think they should.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, color, bg, title, description }) => (
            <div
              key={title}
              className="rounded-xl border border-border bg-card p-6 hover:border-primary/30 hover:shadow-sm transition-all"
            >
              <div className={`inline-flex rounded-lg p-2.5 ${bg} mb-4`}>
                <Icon className={`h-5 w-5 ${color}`} />
              </div>
              <h3 className="font-semibold text-foreground mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-secondary/50 border-y border-border py-20">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="font-serif text-3xl text-center text-foreground mb-12">
            From chaos to calm in 3 steps
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Add your tasks",
                body: "Enter assignments, exams, and projects with deadlines, difficulty ratings, and estimated time. Takes 30 seconds per task.",
              },
              {
                step: "02",
                title: "Generate your schedule",
                body: "Hit 'Schedule' and StudySync fills your study sessions intelligently — highest priority first, respecting your working hours.",
              },
              {
                step: "03",
                title: "Study and track",
                body: "Work through your plan, mark tasks complete, and watch your streak grow. Overdue items get rescheduled automatically.",
              },
            ].map(({ step, title, body }) => (
              <div key={step} className="flex flex-col gap-3">
                <div
                  className="text-4xl font-serif font-normal"
                  style={{ color: "#5B6CFF", opacity: 0.3 }}
                >
                  {step}
                </div>
                <h3 className="font-semibold text-foreground">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-5xl px-6 py-20">
        <h2 className="font-serif text-3xl text-center text-foreground mb-12">
          Students love it
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map(({ quote, name, role }) => (
            <div
              key={name}
              className="rounded-xl border border-border bg-card p-5 space-y-3"
            >
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-sm text-foreground leading-relaxed">
                &ldquo;{quote}&rdquo;
              </p>
              <div>
                <p className="text-sm font-medium">{name}</p>
                <p className="text-xs text-muted-foreground">{role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="hero-gradient border-t border-border py-20">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <h2 className="font-serif text-4xl text-foreground mb-4">
            Ready to take control?
          </h2>
          <p className="text-muted-foreground mb-8">
            Join thousands of students who plan smarter with StudySync.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-8 py-4 text-lg font-semibold text-primary-foreground hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
          >
            Start for free
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="mx-auto max-w-6xl px-6 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Logo />
            <span>© 2025 StudySync</span>
          </div>
          <p>Plan smarter. Study calmer.</p>
        </div>
      </footer>
    </div>
  );
}
