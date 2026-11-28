import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-[10px] bg-blue text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)] dark:bg-white dark:text-black",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-[18px] w-[18px]">
        <path
          d="M5 7.5h8.5M5 12h5.5M5 16.5h8.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="m14.2 15.2 2.1 2.1 3.9-4.6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-sans text-[17px] font-extrabold tracking-[-0.045em] text-ink">
        Offerly
      </span>
    </span>
  );
}
