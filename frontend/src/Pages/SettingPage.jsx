import { THEMES } from "../constants/theme";
import { Usethemes } from "../store/useTheme";
import { Send } from "lucide-react";
import BrandLogo from "../components/BrandLogo";

const PREVIEW_MESSAGES = [
  { id: 1, content: "Hey! How's it going?", isSent: false },
  { id: 2, content: "I'm doing great! Just working on some new features.", isSent: true },
];

const SettingsPage = () => {
  const { theme, setTheme } = Usethemes();

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-base-100">
      <div className="container mx-auto max-w-5xl px-3 py-6 sm:px-4 sm:py-10">
        <div className="space-y-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold">Theme</h2>
            <p className="text-sm text-base-content/70">Choose a theme for your chat interface</p>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-lg border border-base-300 bg-base-200/45 px-4 py-3">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase text-base-content/55">Active logo</p>
              <p className="truncate text-sm font-semibold capitalize">{theme}</p>
            </div>
            <div className="rounded-2xl bg-base-100 p-2 shadow-sm">
              <BrandLogo size="md" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-8">
            {THEMES.map((t) => (
              <button
                key={t}
                className={`group flex flex-col items-center gap-1.5 rounded-md border p-2 transition-colors ${
                  theme === t ? "border-primary bg-primary/10" : "border-base-300 hover:bg-base-200/50"
                }`}
                onClick={() => setTheme(t)}
              >
                <div className="relative h-8 w-full overflow-hidden rounded-md" data-theme={t}>
                  <div className="absolute left-1 top-1 z-10 rounded bg-base-100/80 p-0.5">
                    <BrandLogo size="xs" />
                  </div>
                  <div className="absolute inset-0 grid grid-cols-4 gap-px p-1">
                    <div className="rounded bg-primary" />
                    <div className="rounded bg-secondary" />
                    <div className="rounded bg-accent" />
                    <div className="rounded bg-neutral" />
                  </div>
                </div>
                <span className="w-full truncate text-center text-[11px] font-medium">
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </span>
              </button>
            ))}
          </div>

          <div>
            <h3 className="mb-3 text-lg font-semibold">Preview</h3>
            <div className="overflow-hidden rounded-md border border-base-300 bg-base-100">
              <div className="bg-base-100 p-2.5 sm:p-4">
                <div className="mx-auto max-w-lg overflow-hidden bg-base-100">
                  <div className="border-b border-base-300 bg-base-100 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex size-8 items-center justify-center rounded-full bg-primary font-medium text-primary-content">
                        J
                      </div>
                      <div>
                        <h3 className="text-sm font-medium">John Doe</h3>
                        <p className="text-xs text-base-content/70">Online</p>
                      </div>
                    </div>
                  </div>

                  <div className="min-h-[200px] max-h-[200px] space-y-4 overflow-y-auto bg-base-100 p-4">
                    {PREVIEW_MESSAGES.map((message) => (
                      <div key={message.id} className={`flex ${message.isSent ? "justify-end" : "justify-start"}`}>
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                            message.isSent ? "bg-primary text-primary-content" : "bg-base-200"
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <p className={`mt-1.5 text-[10px] ${message.isSent ? "text-primary-content/70" : "text-base-content/70"}`}>
                            12:00 PM
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-base-300 bg-base-100 p-4">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        className="input input-bordered h-10 min-w-0 flex-1 text-sm"
                        placeholder="Type a message..."
                        value="This is a preview"
                        readOnly
                      />
                      <button type="button" className="btn btn-primary btn-square h-10 min-h-10 w-10 flex-shrink-0">
                        <Send size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
