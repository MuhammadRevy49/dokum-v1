"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface LoginTransitionOptions {
  redirectTo?: string;
}

interface LoginTransitionContextValue {
  isTransitioning: boolean;
  startLoginTransition: (options?: LoginTransitionOptions) => void;
}

const LoginTransitionContext = createContext<LoginTransitionContextValue>({
  isTransitioning: false,
  startLoginTransition: () => {},
});

type SplashPhase = "idle" | "active" | "exiting";

const REDIRECT_AT_MS = 5500;
const FADE_OUT_AT_MS = 6000;
const UNMOUNT_AT_MS = 6500;

export function LoginTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<SplashPhase>("idle");
  const [sessionKey, setSessionKey] = useState(0);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  const startLoginTransition = useCallback(
    (options?: LoginTransitionOptions) => {
      if (phase !== "idle") return;

      clearAllTimers();
      const target = options?.redirectTo || "/dashboard";

      setSessionKey((k) => k + 1);
      setPhase("active");

      router.prefetch(target);

      const navTimer = window.setTimeout(() => {
        router.replace(target);
      }, REDIRECT_AT_MS);

      const exitTimer = window.setTimeout(() => {
        setPhase("exiting");
      }, FADE_OUT_AT_MS);

      const doneTimer = window.setTimeout(() => {
        setPhase("idle");
      }, UNMOUNT_AT_MS);

      timersRef.current = [navTimer, exitTimer, doneTimer];
    },
    [clearAllTimers, phase, router]
  );

  return (
    <LoginTransitionContext.Provider
      value={{
        isTransitioning: phase !== "idle",
        startLoginTransition,
      }}
    >
      {children}

      {phase !== "idle" && (
        <div
          key={sessionKey}
          role="status"
          aria-live="polite"
          aria-label="Mengalihkan ke dashboard"
          className={cn(
            "fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden select-none",
            "bg-[#FAFAFA] text-slate-900 dark:bg-[#0B0C0F] dark:text-zinc-100",
            "transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
            phase === "active" && "animate-dokum-splash-in opacity-100",
            phase === "exiting" && "pointer-events-none opacity-0 scale-[1.02]"
          )}
        >
          {/* Subtle Ambient Theme-Aware Radial Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(4,117,177,0.07)_0%,rgba(46,190,240,0.035)_34%,transparent_68%)] dark:bg-[radial-gradient(circle_at_50%_46%,rgba(46,190,240,0.12)_0%,rgba(4,117,177,0.06)_36%,transparent_68%)]"
          />

          {/* Centerpiece Animated Logo + Clean Redirect Caption */}
          <div className="relative z-10 flex flex-col items-center px-6 text-center">
            <Image
              src="/images/logo/dokum-loading.webp"
              alt="Dokum"
              width={160}
              height={160}
              unoptimized
              priority
              className="h-32 w-32 object-contain sm:h-40 sm:w-40"
            />

            <div
              style={{ animationDelay: "140ms" }}
              className="animate-dokum-fade-up mt-7 flex flex-col items-center gap-3"
            >
              <p className="text-xs font-medium tracking-wide text-muted-foreground sm:text-[13px]">
                Menyiapkan &amp; mengalihkan ke dashboard...
              </p>

              {/* Sleek Hairline Progress Bar */}
              <div className="h-[3px] w-44 overflow-hidden rounded-full bg-black/[0.07] sm:w-52 dark:bg-white/[0.09]">
                <div className="animate-dokum-progress h-full w-full rounded-full bg-dokum-gradient" />
              </div>
            </div>
          </div>
        </div>
      )}
    </LoginTransitionContext.Provider>
  );
}

export function useLoginTransition() {
  return useContext(LoginTransitionContext);
}
