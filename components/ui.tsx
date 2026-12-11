"use client";

import {
  useEffect,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { ChevronDown, Info, X } from "lucide-react";
import { cn, initials } from "@/lib/utils";

type ButtonVariant =
  | "primary"
  | "dark"
  | "secondary"
  | "ghost"
  | "danger"
  | "outline";
type ButtonSize = "sm" | "md" | "lg" | "icon";

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "bg-blue text-white border border-blue hover:bg-blue-2 hover:-translate-y-0.5 dark:bg-white dark:text-black dark:border-white dark:hover:bg-[#e5e5e5]",
  dark: "bg-ink text-bg border border-ink hover:opacity-90 hover:-translate-y-0.5",
  secondary:
    "bg-surface text-ink border border-line hover:bg-surface-2 hover:-translate-y-0.5",
  ghost:
    "text-muted hover:bg-surface-2 hover:text-ink border border-transparent",
  danger:
    "bg-red-soft text-red border border-red/20 hover:bg-red/15 hover:-translate-y-0.5",
  outline:
    "border border-line-strong text-ink hover:bg-surface-2 hover:-translate-y-0.5",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs rounded-full",
  md: "h-11 px-5 text-sm rounded-full",
  lg: "h-12 px-6 text-[15px] rounded-full",
  icon: "h-9 w-9 p-0 rounded-full",
};

export function Button({
  className,
  variant = "secondary",
  size = "md",
  type = "button",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-semibold transition-[background-color,color,opacity,transform,border-color] duration-200 disabled:pointer-events-none disabled:opacity-45",
        buttonVariants[variant],
        buttonSizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[18px] border border-line bg-surface shadow-card",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

type BadgeTone =
  | "neutral"
  | "emerald"
  | "violet"
  | "amber"
  | "red"
  | "blue"
  | "sky";

const badgeTones: Record<BadgeTone, string> = {
  neutral: "bg-surface-2 text-muted border-line",
  emerald: "bg-emerald-soft text-emerald border-emerald/20",
  violet: "bg-violet-soft text-violet border-violet/20",
  amber: "bg-amber-soft text-amber border-amber/20",
  red: "bg-red-soft text-red border-red/20",
  blue: "bg-blue-soft text-blue border-blue/20",
  sky: "bg-sky-soft text-sky border-sky/20",
};

export function Badge({
  children,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-medium uppercase leading-none tracking-[0.05em]",
        badgeTones[tone],
        className,
      )}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" /> : null}
      {children}
    </span>
  );
}

export function Label({
  children,
  htmlFor,
  className,
}: {
  children: ReactNode;
  htmlFor?: string;
  className?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        "mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-muted",
        className,
      )}
    >
      {children}
    </label>
  );
}

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-xl border border-line bg-surface/80 px-4 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-sage/50 focus:ring-2 focus:ring-sage/10",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-28 w-full resize-y rounded-xl border border-line bg-surface/80 px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-sage/50 focus:ring-2 focus:ring-sage/10",
        className,
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative block">
      <select
        className={cn(
          "h-11 w-full appearance-none rounded-xl border border-line bg-surface/80 py-0 pl-4 pr-10 text-[15px] text-ink outline-none transition focus:border-sage/50 focus:ring-2 focus:ring-sage/10",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-faint"
      />
    </span>
  );
}

export function Field({
  label,
  children,
  hint,
  className,
  htmlFor,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
  className?: string;
  htmlFor?: string;
}) {
  return (
    <div className={className}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint ? <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{hint}</p> : null}
    </div>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
  size = "md",
}: {
  options: Array<{ value: T; label: string; dot?: string; count?: number }>;
  value: T;
  onChange: (value: T) => void;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border border-line bg-surface-2/80 p-1",
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full font-semibold transition-all duration-150",
              size === "sm" ? "h-8 px-3 text-[11.5px]" : "h-9 px-4 text-[12.5px]",
              active
                ? "bg-ink text-bg shadow-sm"
                : "text-muted hover:text-ink",
            )}
          >
            {option.dot ? (
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: option.dot }}
              />
            ) : null}
            {option.label}
            {option.count !== undefined ? (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 font-mono text-[10.5px] leading-none",
                  active ? "bg-surface-2 text-muted" : "text-faint",
                )}
              >
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-[36px] font-normal leading-[1.02] tracking-[-0.04em] text-ink sm:text-[44px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[18px] border border-dashed border-line-strong bg-surface/50 px-6 py-12 text-center",
        className,
      )}
    >
      {icon ? (
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border border-line bg-surface text-muted">
          {icon}
        </div>
      ) : null}
      <p className="font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">{title}</p>
      {description ? (
        <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon,
  onClick,
  ariaLabel,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  tone?: BadgeTone;
  onClick?: () => void;
  ariaLabel?: string;
}) {
  const card = (
    <Card
      className={cn(
        "p-5 sm:p-6",
        onClick && "cursor-pointer transition hover:border-line-strong",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-sans text-[12px] font-semibold uppercase tracking-[0.05em] text-muted">
            {label}
          </p>
          <p className="mt-3 font-display text-[42px] font-normal leading-none tracking-[-0.045em] text-ink">
            {value}
          </p>
        </div>
        {icon ? <span className="mt-0.5 text-faint">{icon}</span> : null}
      </div>
    </Card>
  );

  if (!onClick) return card;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={ariaLabel ?? label}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      }}
      className="rounded-[18px] outline-none focus-visible:ring-2 focus-visible:ring-sage/40"
    >
      {card}
    </div>
  );
}

export function InfoTip({ text }: { text: string }) {
  return (
    <span
      title={text}
      className="inline-flex cursor-help items-center text-faint transition hover:text-muted"
      aria-label={text}
    >
      <Info size={12} strokeWidth={1.8} />
    </span>
  );
}

export function Avatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-semibold tracking-wide text-bg",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  const widths = {
    sm: "max-w-md",
    md: "max-w-xl",
    lg: "max-w-3xl",
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "animate-rise flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-[24px] border border-line bg-surface shadow-float sm:rounded-[24px]",
          widths[size],
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-[22px] font-normal leading-tight tracking-[-0.03em] text-ink">
              {title}
            </h2>
            {description ? (
              <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>
            ) : null}
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
            <X size={16} />
          </Button>
        </div>
        <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer ? (
          <div className="flex items-center justify-end gap-2 border-t border-line bg-surface-2/50 px-5 py-3 sm:px-6">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-surface-2",
        className,
      )}
    />
  );
}
