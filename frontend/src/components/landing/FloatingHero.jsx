import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, CheckCheck, ChevronDown, Image as ImageIcon } from "lucide-react";
import { Link } from "react-router-dom";

const ROTATING_PHRASES = [
  "hey.",
  "on my way.",
  "call me?",
  "miss you.",
  "game night?",
];

const FloatingBubble = ({
  children,
  className = "",
  depth = 18,
  delay = 0,
  floatY = 8,
  duration = 5.5,
  mouseX,
  mouseY,
}) => {
  const x = useTransform(mouseX, [-0.5, 0.5], [-depth, depth]);
  const y = useTransform(mouseY, [-0.5, 0.5], [-depth * 0.7, depth * 0.7]);

  return (
    <motion.div
      style={{ x, y }}
      initial={{ opacity: 0, scale: 0.85, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`pointer-events-auto select-none ${className}`}
    >
      <motion.div
        animate={{ y: [0, -floatY, 0] }}
        transition={{
          duration,
          repeat: Infinity,
          ease: "easeInOut",
          delay: delay * 0.8,
        }}
        whileHover={{ scale: 1.06, transition: { type: "spring", stiffness: 400, damping: 22 } }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

FloatingBubble.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  depth: PropTypes.number,
  delay: PropTypes.number,
  floatY: PropTypes.number,
  duration: PropTypes.number,
  mouseX: PropTypes.object.isRequired,
  mouseY: PropTypes.object.isRequired,
};

const FloatingHero = () => {
  const sectionRef = useRef(null);
  const [phraseIndex, setPhraseIndex] = useState(0);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mouseX = useSpring(rawX, { stiffness: 120, damping: 20, mass: 0.5 });
  const mouseY = useSpring(rawY, { stiffness: 120, damping: 20, mass: 0.5 });

  useEffect(() => {
    const id = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % ROTATING_PHRASES.length);
    }, 2600);
    return () => clearInterval(id);
  }, []);

  const handleMouseMove = (event) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    rawX.set((event.clientX - rect.left) / rect.width - 0.5);
    rawY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative isolate flex min-h-[calc(var(--app-height)-4.5rem)] w-full flex-col items-center justify-center overflow-hidden px-4 py-16 sm:px-6"
    >
      {/* Dramatic animated radial horizon spotlight (dead-center wrapper so motion scale never overrides translate) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center"
      >
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.42, 0.62, 0.42] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="h-[32rem] w-[32rem] rounded-full blur-[110px] sm:h-[42rem] sm:w-[52rem]"
          style={{
            background:
              "radial-gradient(ellipse at center, oklch(var(--p) / 0.42) 0%, oklch(var(--s) / 0.22) 45%, transparent 72%)",
          }}
        />
      </div>

      {/* Subtle spinning orbital rings centered behind centerpiece */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 hidden items-center justify-center md:flex"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
          className="relative h-[34rem] w-[34rem] rounded-full border border-base-content/[0.08] xl:h-[42rem] xl:w-[42rem]"
        >
          <span
            className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full"
            style={{
              background: "oklch(var(--p))",
              boxShadow: "0 0 18px oklch(var(--p) / 0.85)",
            }}
          />
        </motion.div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 hidden items-center justify-center md:flex"
      >
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 64, repeat: Infinity, ease: "linear" }}
          className="h-[24rem] w-[24rem] rounded-full border border-dashed border-base-content/[0.09] xl:h-[29rem] xl:w-[29rem]"
        />
      </div>

      {/* Subtle masked dot-grid */}
      <div
        aria-hidden="true"
        className="landing-dot-grid pointer-events-none absolute inset-0 -z-10 opacity-65"
      />

      {/* Desktop floating message bubbles around negative space */}
      <div className="pointer-events-none absolute inset-0 mx-auto hidden max-w-6xl lg:block">
        {/* Top-left: Incoming text */}
        <FloatingBubble
          mouseX={mouseX}
          mouseY={mouseY}
          depth={22}
          delay={0.25}
          floatY={9}
          duration={5.2}
          className="absolute left-[4%] top-[16%] xl:left-[7%]"
        >
          <div className="flex items-center gap-2.5 rounded-3xl rounded-bl-md border border-base-300/80 bg-base-100/85 px-4 py-2.5 shadow-2xl shadow-base-content/10 backdrop-blur-xl">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary/20 text-[11px] font-bold text-secondary">
              M
            </span>
            <span className="text-sm font-medium text-base-content">coffee at 7?</span>
            <span className="text-xs text-base-content/40">8:41</span>
          </div>
        </FloatingBubble>

        {/* Top-right: Sent bubble with seen receipt */}
        <FloatingBubble
          mouseX={mouseX}
          mouseY={mouseY}
          depth={28}
          delay={0.4}
          floatY={11}
          duration={6}
          className="absolute right-[4%] top-[19%] xl:right-[8%]"
        >
          <div className="flex items-center gap-2 rounded-3xl rounded-br-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-content shadow-2xl shadow-primary/25">
            <span>omw!!</span>
            <CheckCheck className="size-4 opacity-90" />
          </div>
        </FloatingBubble>

        {/* Mid-left: Live typing indicator pill */}
        <FloatingBubble
          mouseX={mouseX}
          mouseY={mouseY}
          depth={16}
          delay={0.55}
          floatY={7}
          duration={4.6}
          className="absolute left-[3%] top-[50%] xl:left-[5%]"
        >
          <div className="flex items-center gap-2.5 rounded-full border border-base-300/80 bg-base-100/80 px-3.5 py-2 shadow-xl shadow-base-content/10 backdrop-blur-xl">
            <span className="size-2 rounded-full bg-success" />
            <span className="text-xs font-medium text-base-content/65">Aarav</span>
            <span className="flex items-center gap-1 pr-0.5">
              <span className="landing-typing-dot size-1.5 rounded-full bg-primary" />
              <span className="landing-typing-dot size-1.5 rounded-full bg-primary" />
              <span className="landing-typing-dot size-1.5 rounded-full bg-primary" />
            </span>
          </div>
        </FloatingBubble>

        {/* Mid-right: Group chat pill with stacked avatars */}
        <FloatingBubble
          mouseX={mouseX}
          mouseY={mouseY}
          depth={24}
          delay={0.65}
          floatY={8}
          duration={5.8}
          className="absolute right-[2%] top-[51%] xl:right-[5%]"
        >
          <div className="flex items-center gap-3 rounded-full border border-base-300/80 bg-base-100/85 py-2 pl-2.5 pr-4 shadow-xl shadow-base-content/10 backdrop-blur-xl">
            <div className="flex -space-x-2">
              <span className="flex size-6 items-center justify-center rounded-full border-2 border-base-100 bg-primary text-[9px] font-bold text-primary-content">
                A
              </span>
              <span className="flex size-6 items-center justify-center rounded-full border-2 border-base-100 bg-secondary text-[9px] font-bold text-secondary-content">
                Z
              </span>
              <span className="flex size-6 items-center justify-center rounded-full border-2 border-base-100 bg-accent text-[9px] font-bold text-accent-content">
                K
              </span>
            </div>
            <span className="text-xs font-semibold text-base-content/85">Weekend Squad</span>
          </div>
        </FloatingBubble>

        {/* Bottom-left: Photo attachment bubble */}
        <FloatingBubble
          mouseX={mouseX}
          mouseY={mouseY}
          depth={20}
          delay={0.75}
          floatY={10}
          duration={6.4}
          className="absolute bottom-[14%] left-[9%] xl:left-[13%]"
        >
          <div className="flex items-center gap-2.5 rounded-3xl rounded-bl-md border border-base-300/80 bg-base-100/85 p-2 pr-4 shadow-2xl shadow-base-content/10 backdrop-blur-xl">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/35 via-secondary/35 to-accent/35">
              <ImageIcon className="size-4 text-primary" />
            </div>
            <div>
              <p className="text-xs font-bold leading-tight">sunset.webp</p>
              <p className="text-[10px] text-base-content/50">Photo · Just now</p>
            </div>
          </div>
        </FloatingBubble>

        {/* Bottom-right: Edited message bubble */}
        <FloatingBubble
          mouseX={mouseX}
          mouseY={mouseY}
          depth={26}
          delay={0.85}
          floatY={7}
          duration={5.4}
          className="absolute bottom-[15%] right-[10%] xl:right-[14%]"
        >
          <div className="rounded-3xl rounded-br-md border border-primary/35 bg-base-100/85 px-4 py-2.5 shadow-2xl shadow-base-content/10 backdrop-blur-xl">
            <p className="text-sm font-medium text-base-content">make it 8pm instead</p>
            <p className="mt-0.5 text-right text-[10px] font-medium text-primary">edited</p>
          </div>
        </FloatingBubble>
      </div>

      {/* CENTERPIECE */}
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-5xl font-extrabold leading-[1.04] tracking-tight sm:text-7xl lg:text-[5.25rem]"
        >
          <span className="block text-base-content">Just say</span>
          <span className="relative mt-0.5 inline-grid min-h-[1.32em] place-items-center overflow-hidden px-3 pb-[0.12em] align-bottom leading-[1.18]">
            <AnimatePresence mode="wait">
              <motion.span
                key={ROTATING_PHRASES[phraseIndex]}
                initial={{ y: "60%", opacity: 0, filter: "blur(6px)" }}
                animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
                exit={{ y: "-60%", opacity: 0, filter: "blur(6px)" }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="landing-gradient-text col-start-1 row-start-1 whitespace-nowrap px-2 pb-[0.1em]"
              >
                {ROTATING_PHRASES[phraseIndex]}
              </motion.span>
            </AnimatePresence>
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="mt-3 max-w-md text-base leading-relaxed text-base-content/65 sm:mt-4 sm:text-lg"
        >
          Your friends, your groups, your vibe — live in one clean space.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
        >
          <Link
            to="/signup"
            className="landing-shimmer-btn btn btn-primary h-12 min-h-12 gap-2.5 rounded-full px-8 text-sm font-bold shadow-xl shadow-primary/30 transition-transform hover:-translate-y-0.5 active:scale-[0.98] sm:text-base"
          >
            Start chatting
            <ArrowRight className="size-4" />
          </Link>
          <Link
            to="/login"
            className="btn btn-ghost h-12 min-h-12 rounded-full border border-base-300/80 bg-base-100/60 px-7 text-sm font-semibold backdrop-blur-md hover:border-primary/40 hover:bg-base-200/70 sm:text-base"
          >
            Sign in
          </Link>
        </motion.div>

        {/* Compact animated bubble trio on mobile & tablet */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.35 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-2.5 lg:hidden"
        >
          <div className="flex items-center gap-2 rounded-full border border-base-300/80 bg-base-100/85 px-3.5 py-2 text-xs font-medium shadow-lg backdrop-blur-md">
            <span className="size-2 rounded-full bg-success" />
            <span>coffee at 7?</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-primary-content shadow-lg shadow-primary/25">
            <span>omw!!</span>
            <CheckCheck className="size-3.5" />
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-base-300/80 bg-base-100/85 px-3.5 py-2 text-xs text-base-content/65 shadow-lg backdrop-blur-md">
            <span className="landing-typing-dot size-1.5 rounded-full bg-primary" />
            <span className="landing-typing-dot size-1.5 rounded-full bg-primary" />
            <span className="landing-typing-dot size-1.5 rounded-full bg-primary" />
          </div>
        </motion.div>
      </div>

      {/* Minimal scroll indicator */}
      <motion.a
        href="#features"
        aria-label="Scroll to features"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full p-2 text-base-content/35 transition-colors hover:text-primary"
      >
        <ChevronDown className="size-5" />
      </motion.a>
    </section>
  );
};

export default FloatingHero;
