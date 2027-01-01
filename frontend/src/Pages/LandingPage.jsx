import { MotionConfig, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import FloatingHero from "../components/landing/FloatingHero";
import LiveMarquee from "../components/landing/LiveMarquee";
import FeatureBento from "../components/landing/FeatureBento";
import HowItWorks from "../components/landing/HowItWorks";

const LandingPage = () => (
  <MotionConfig reducedMotion="user">
    <main className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden scroll-smooth bg-base-100">
      {/* EYE-CATCHING MINIMAL HERO */}
      <FloatingHero />

      {/* MARQUEE */}
      <LiveMarquee />

      {/* BENTO FEATURES + LIVE THEME SWITCHER */}
      <FeatureBento />

      {/* HOW IT WORKS */}
      <HowItWorks />

      {/* FINAL CTA */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-16 pt-4 sm:px-6 sm:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative isolate overflow-hidden rounded-[2rem] border border-primary/30 bg-base-200/60 px-6 py-12 text-center shadow-2xl shadow-base-content/10 backdrop-blur-xl sm:px-12 sm:py-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-10 -top-24 -z-10 h-64 rounded-full opacity-40 blur-3xl"
            style={{
              background:
                "linear-gradient(90deg, oklch(var(--p) / 0.6), oklch(var(--s) / 0.55), oklch(var(--a) / 0.5))",
            }}
          />

          <h2 className="font-display mx-auto max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Ready to bring your crew{" "}
            <span className="landing-gradient-text">together?</span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-base-content/70 sm:text-base">
            Join Yaroo in seconds and start messaging friends in real time with the look
            and feel you pick.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/signup"
              className="landing-shimmer-btn btn btn-primary btn-lg h-12 min-h-12 gap-2 rounded-2xl px-8 text-sm font-bold shadow-lg shadow-primary/25 transition-transform hover:-translate-y-0.5 sm:text-base"
            >
              Create free account
              <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/login"
              className="btn btn-outline btn-lg h-12 min-h-12 rounded-2xl border-base-content/20 px-7 text-sm font-semibold hover:border-primary hover:bg-primary/10 hover:text-base-content sm:text-base"
            >
              I already have an account
            </Link>
          </div>
        </motion.div>
      </section>
    </main>
  </MotionConfig>
);

export default LandingPage;
