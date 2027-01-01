import { motion } from "framer-motion";
import { MessagesSquare, UserPlus, Users } from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: UserPlus,
    title: "Create your account",
    description:
      "Sign up in seconds with your email and a unique username — no bloat, no extra hoops.",
  },
  {
    number: "02",
    icon: Users,
    title: "Find your people",
    description:
      "Search friends by username, accept requests, or spin up a group chat for your whole crew.",
  },
  {
    number: "03",
    icon: MessagesSquare,
    title: "Start talking live",
    description:
      "Send messages, photos, and GIFs in real time with typing indicators, seen checks, and custom themes.",
  },
];

const HowItWorks = () => (
  <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.55 }}
      className="mx-auto mb-12 max-w-xl text-center sm:mb-16"
    >
      <span className="inline-flex items-center gap-2 rounded-full border border-base-300 bg-base-200/60 px-3.5 py-1 text-xs font-semibold text-base-content/75">
        Ready in under a minute
      </span>
      <h2 className="font-display mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
        From sign-up to first hello
      </h2>
    </motion.div>

    <div className="relative grid grid-cols-1 gap-6 md:grid-cols-3">
      {/* Subtle connecting gradient line on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-16 right-16 top-11 hidden h-px bg-gradient-to-r from-primary/10 via-primary/50 to-primary/10 md:block"
      />

      {STEPS.map((step, index) => {
        const Icon = step.icon;
        return (
          <motion.div
            key={step.number}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center rounded-3xl border border-base-300/70 bg-base-100/70 p-6 text-center backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-base-content/5"
          >
            <div className="relative mb-5 flex size-16 items-center justify-center rounded-2xl border border-primary/25 bg-base-100 shadow-lg shadow-primary/10">
              <Icon className="size-7 text-primary" />
              <span className="absolute -right-2 -top-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-content">
                {step.number}
              </span>
            </div>
            <h3 className="font-display text-lg font-bold">{step.title}</h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-base-content/70">
              {step.description}
            </p>
          </motion.div>
        );
      })}
    </div>
  </section>
);

export default HowItWorks;
