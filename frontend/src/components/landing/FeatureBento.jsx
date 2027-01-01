import { useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  CheckCheck,
  ImagePlus,
  MessageCircle,
  Palette,
  PencilLine,
  Search,
  UserPlus,
  Users,
} from "lucide-react";
import SpotlightCard from "./SpotlightCard";
import { Usethemes } from "../../store/useTheme";

const FEATURED_THEMES = [
  "halloween",
  "synthwave",
  "dracula",
  "sunset",
  "emerald",
  "nord",
  "cupcake",
  "night",
  "luxury",
  "light",
];

const FeatureBento = () => {
  const { theme, setTheme } = Usethemes();
  const [friendAdded, setFriendAdded] = useState(false);
  const [edited, setEdited] = useState(false);

  return (
    <section id="features" className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto mb-12 max-w-2xl text-center sm:mb-16"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
          Built for real conversations
        </span>
        <h2 className="font-display mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
          Everything you need to{" "}
          <span className="landing-gradient-text">stay close.</span>
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-base-content/70 sm:text-base">
          Fast, expressive, and clutter-free. Every feature inside Yaroo is tuned for
          instant real-time messaging across desktop and mobile.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
        {/* Card 1: Real-time Direct Chats (Wide) */}
        <SpotlightCard className="md:col-span-4" delay={0.05}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="mb-4 inline-flex size-11 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                <MessageCircle className="size-5" />
              </div>
              <h3 className="font-display text-xl font-bold sm:text-2xl">
                Real-time speed with live typing &amp; seen receipts
              </h3>
              <p className="mt-2 max-w-md text-sm text-base-content/70">
                Powered by Socket.IO so messages, typing pulses, and online status land the
                moment they happen — no refresh needed.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 rounded-2xl border border-base-300/60 bg-base-200/45 p-4">
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.15 }}
              className="flex items-center gap-2.5"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary/20 text-xs font-bold text-secondary">
                R
              </span>
              <span className="rounded-2xl rounded-bl-md border border-base-300/70 bg-base-100 px-3.5 py-2 text-xs font-medium shadow-sm sm:text-sm">
                Just pushed the new build! Ready to test?
              </span>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.3 }}
              className="flex items-center justify-end gap-2"
            >
              <span className="rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-xs font-medium text-primary-content shadow-sm sm:text-sm">
                Opening it right now
              </span>
              <CheckCheck className="size-4 shrink-0 text-primary" />
            </motion.div>
            <div className="flex items-center gap-2 pl-10 text-[11px] text-base-content/55">
              <span className="inline-flex items-center gap-1">
                <span className="landing-typing-dot size-1.5 rounded-full bg-primary" />
                <span className="landing-typing-dot size-1.5 rounded-full bg-primary" />
                <span className="landing-typing-dot size-1.5 rounded-full bg-primary" />
              </span>
              <span>Rohan is typing...</span>
            </div>
          </div>
        </SpotlightCard>

        {/* Card 2: Group Hangouts */}
        <SpotlightCard className="md:col-span-2" delay={0.1}>
          <div className="mb-4 inline-flex size-11 items-center justify-center rounded-2xl bg-secondary/15 text-secondary">
            <Users className="size-5" />
          </div>
          <h3 className="font-display text-xl font-bold">Group Hangouts</h3>
          <p className="mt-2 text-sm text-base-content/70">
            Pull friends into one shared space with group chats and seen tracking.
          </p>

          <div className="mt-auto pt-6">
            <div className="rounded-2xl border border-base-300/60 bg-base-200/50 p-4">
              <div className="flex items-center -space-x-2.5">
                {[
                  { letter: "M", cls: "bg-primary text-primary-content" },
                  { letter: "A", cls: "bg-secondary text-secondary-content" },
                  { letter: "Z", cls: "bg-accent text-accent-content" },
                  { letter: "K", cls: "bg-neutral text-neutral-content" },
                ].map((avatar, i) => (
                  <motion.div
                    key={avatar.letter}
                    initial={{ scale: 0.7, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.15 + i * 0.08, type: "spring", stiffness: 350 }}
                    className={`flex size-9 items-center justify-center rounded-full border-2 border-base-100 text-xs font-bold shadow-sm ${avatar.cls}`}
                  >
                    {avatar.letter}
                  </motion.div>
                ))}
                <span className="pl-4 text-xs font-semibold text-base-content/70">+ more</span>
              </div>
              <p className="mt-3 text-xs font-medium text-base-content/60">
                College Crew · 3 online now
              </p>
            </div>
          </div>
        </SpotlightCard>

        {/* Card 3: Find Friends */}
        <SpotlightCard className="md:col-span-2" delay={0.14}>
          <div className="mb-4 inline-flex size-11 items-center justify-center rounded-2xl bg-accent/15 text-accent">
            <Search className="size-5" />
          </div>
          <h3 className="font-display text-xl font-bold">Friend Discovery</h3>
          <p className="mt-2 text-sm text-base-content/70">
            Search by username, discover people, and manage friend requests cleanly.
          </p>

          <div className="mt-auto pt-6">
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-base-300/60 bg-base-200/50 p-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
                  S
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold">Samira</p>
                  <p className="truncate text-[11px] text-base-content/55">@samira_v</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFriendAdded((v) => !v)}
                className={`btn btn-xs h-8 shrink-0 gap-1 rounded-xl px-2.5 transition-all ${
                  friendAdded ? "btn-success" : "btn-primary"
                }`}
              >
                {friendAdded ? (
                  <>
                    <Check className="size-3.5" />
                    Added
                  </>
                ) : (
                  <>
                    <UserPlus className="size-3.5" />
                    Add
                  </>
                )}
              </button>
            </div>
          </div>
        </SpotlightCard>

        {/* Card 4: Image Sharing */}
        <SpotlightCard className="md:col-span-2" delay={0.18}>
          <div className="mb-4 inline-flex size-11 items-center justify-center rounded-2xl bg-info/15 text-info">
            <ImagePlus className="size-5" />
          </div>
          <h3 className="font-display text-xl font-bold">Photo &amp; GIF Sharing</h3>
          <p className="mt-2 text-sm text-base-content/70">
            Share JPEG, PNG, WebP, or GIF moments straight inside any chat with instant
            preview.
          </p>

          <div className="mt-auto pt-6">
            <div className="relative flex h-24 items-center justify-center">
              <div className="absolute h-20 w-28 -translate-x-5 -rotate-6 rounded-2xl border border-base-300/80 bg-gradient-to-br from-secondary/35 via-base-200 to-accent/35 shadow-md transition-transform duration-300 group-hover:-translate-x-7 group-hover:-rotate-12" />
              <div className="absolute h-20 w-28 translate-x-5 rotate-6 rounded-2xl border border-base-300/80 bg-gradient-to-br from-primary/35 via-base-200 to-info/35 shadow-md transition-transform duration-300 group-hover:translate-x-7 group-hover:rotate-12" />
              <div className="relative flex h-20 w-28 flex-col items-center justify-center gap-1 rounded-2xl border border-primary/40 bg-base-100 shadow-lg transition-transform duration-300 group-hover:-translate-y-1">
                <ImagePlus className="size-5 text-primary" />
                <span className="text-[10px] font-semibold text-base-content/70">Up to 5 MB</span>
              </div>
            </div>
          </div>
        </SpotlightCard>

        {/* Card 5: Edit & Delete Messages */}
        <SpotlightCard className="md:col-span-2" delay={0.22}>
          <div className="mb-4 inline-flex size-11 items-center justify-center rounded-2xl bg-success/15 text-success">
            <PencilLine className="size-5" />
          </div>
          <h3 className="font-display text-xl font-bold">Edit &amp; Delete</h3>
          <p className="mt-2 text-sm text-base-content/70">
            Caught a typo? Fix it or remove a sent message anytime with zero fuss.
          </p>

          <div className="mt-auto pt-6">
            <div className="space-y-2 rounded-2xl border border-base-300/60 bg-base-200/50 p-3.5">
              <div className="rounded-xl bg-primary px-3 py-2 text-xs font-medium text-primary-content">
                {edited ? "Meet at 8 PM sharp! ✨" : "Meet at 80 PM sharp!"}
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-base-content/55">
                  {edited ? "Edited just now" : "Spot the typo?"}
                </span>
                <button
                  type="button"
                  onClick={() => setEdited((v) => !v)}
                  className="font-semibold text-primary hover:underline"
                >
                  {edited ? "Reset" : "Edit message"}
                </button>
              </div>
            </div>
          </div>
        </SpotlightCard>

        {/* Card 6: Live Theme Switcher (Full Width Showcase) */}
        <SpotlightCard className="md:col-span-6" delay={0.25}>
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  <Palette className="size-3.5" />
                  Live Theme Preview · 32 themes in Settings
                </div>
                <h3 className="font-display text-xl font-bold sm:text-2xl">
                  Pick a vibe — watch Yaroo transform live
                </h3>
                <p className="mt-1.5 text-sm text-base-content/70">
                  Click any theme below to switch the whole page instantly. Current theme:{" "}
                  <span className="font-semibold capitalize text-primary">{theme}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {FEATURED_THEMES.map((t) => {
                const isActive = theme === t;
                return (
                  <button
                    key={t}
                    type="button"
                    data-theme={t}
                    onClick={() => setTheme(t)}
                    aria-pressed={isActive}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-2xl border bg-base-100 px-3.5 py-2 text-xs font-semibold text-base-content transition-all hover:-translate-y-0.5 hover:shadow-md sm:text-sm ${
                      isActive
                        ? "border-primary ring-2 ring-primary/40"
                        : "border-base-300/80"
                    }`}
                  >
                    <span className="flex shrink-0 gap-1">
                      <span className="size-2.5 rounded-full bg-primary" />
                      <span className="size-2.5 rounded-full bg-secondary" />
                      <span className="size-2.5 rounded-full bg-accent" />
                    </span>
                    <span className="whitespace-nowrap capitalize">{t}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
};

export default FeatureBento;
