import {
  Bell,
  CheckCheck,
  ImagePlus,
  MessageSquare,
  Palette,
  PencilLine,
  Search,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";

const ITEMS = [
  { icon: Zap, label: "Instant Socket.IO delivery" },
  { icon: MessageSquare, label: "Direct 1-on-1 chats" },
  { icon: Users, label: "Group conversations" },
  { icon: CheckCheck, label: "Live seen receipts" },
  { icon: Sparkles, label: "Typing indicators" },
  { icon: ImagePlus, label: "Photo & GIF sharing" },
  { icon: Search, label: "Friend discovery" },
  { icon: PencilLine, label: "Edit & delete messages" },
  { icon: Palette, label: "32 custom themes" },
  { icon: Bell, label: "In-app notifications" },
];

const LiveMarquee = () => (
  <section
    aria-label="Yaroo capabilities"
    className="landing-marquee relative w-full overflow-hidden border-y border-base-300/60 bg-base-200/35 py-4"
  >
    <div className="landing-marquee-mask overflow-hidden">
      <div className="landing-marquee-track flex items-center gap-3">
        {[...ITEMS, ...ITEMS].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={`${item.label}-${idx}`}
              className="flex shrink-0 items-center gap-2 rounded-full border border-base-300/70 bg-base-100/80 px-4 py-2 text-xs font-medium text-base-content/80 backdrop-blur-sm sm:text-sm"
            >
              <Icon className="size-3.5 text-primary" />
              <span>{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);

export default LiveMarquee;
