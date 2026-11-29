import { useEffect, useRef, type ReactNode } from "react";
import { ArrowUpRight, X, Orbit, Sparkles, Terminal, type LucideIcon } from "lucide-react";

export function IconButton({
  icon: Icon,
  label,
  onClick,
  className = "",
}: {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button className={`icon-btn ${className}`} aria-label={label} title={label} onClick={onClick}>
      <Icon size={17} strokeWidth={1.7} />
    </button>
  );
}
export function Panel({
  children,
  className = "",
  title,
  icon: Icon,
  action,
  onAction,
  eyebrow,
}: {
  children: ReactNode;
  className?: string;
  title?: string;
  icon?: LucideIcon;
  action?: string;
  onAction?: () => void;
  eyebrow?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      {title && (
        <div className="panel-heading">
          <div className="panel-title">
            {Icon && <Icon size={16} />}
            <h2>{title}</h2>
            {eyebrow && <span className="small-count">{eyebrow}</span>}
          </div>
          {action && (
            <button className="text-action" onClick={onAction}>
              {action}
              <ArrowUpRight size={13} />
            </button>
          )}
        </div>
      )}
      {children}
    </section>
  );
}
export function Badge({ children, color = "violet" }: { children: ReactNode; color?: string }) {
  return <span className={`badge ${color}`}>{children}</span>;
}
export function Progress({ value, color = "var(--accent)" }: { value: number; color?: string }) {
  return (
    <div className="progress-track">
      <span style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }} />
    </div>
  );
}
export function ProjectIcon({
  type,
  color = "violet",
  small = false,
}: {
  type: string;
  color?: string;
  small?: boolean;
}) {
  const Icon = type === "sparkles" ? Sparkles : type === "terminal" ? Terminal : Orbit;
  return (
    <div className={`project-icon ${color} ${small ? "small" : ""}`}>
      <Icon size={small ? 17 : 23} strokeWidth={1.5} />
    </div>
  );
}
export function Modal({
  title,
  children,
  onClose,
  wide = false,
  subtitle,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
  subtitle?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = setTimeout(
      () =>
        (
          ref.current?.querySelector<HTMLElement>("input, textarea, select") ??
          ref.current?.querySelector<HTMLElement>("button")
        )?.focus(),
      40,
    );
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab" && ref.current) {
        const els = Array.from(
          ref.current.querySelectorAll<HTMLElement>(
            'button, input, textarea, select, a[href], [tabindex="0"]',
          ),
        ).filter((el) => !el.hasAttribute("disabled"));
        if (e.shiftKey && document.activeElement === els[0]) {
          e.preventDefault();
          els[els.length - 1]?.focus();
        } else if (!e.shiftKey && document.activeElement === els[els.length - 1]) {
          e.preventDefault();
          els[0]?.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = old;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, []);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`modal ${wide ? "wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        ref={ref}
      >
        <div className="modal-heading">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <IconButton icon={X} label="Close dialog" onClick={onClose} />
        </div>
        {children}
      </div>
    </div>
  );
}
export function Empty({ title, description }: { title: string; description: string }) {
  return (
    <div className="empty">
      <Sparkles size={26} />
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
export function Heatmap({ large = false }: { large?: boolean }) {
  return (
    <div className={`heatmap ${large ? "large" : ""}`} aria-label="Sample coding activity heatmap">
      {Array.from({ length: large ? 210 : 105 }, (_, i) => (
        <span
          key={i}
          className={`heat-${(i * 13 + Math.floor(i / 7) * 3) % 11 < 3 ? 0 : ((i * 7) % 4) + 1}`}
        />
      ))}
    </div>
  );
}
export function LineChart({ cyan = false }: { cyan?: boolean }) {
  return (
    <svg
      className="line-chart"
      viewBox="0 0 500 155"
      role="img"
      aria-label="Sample rating history, trending upward"
    >
      <defs>
        <linearGradient id={cyan ? "chartC" : "chartV"} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={cyan ? "#7bd4d4" : "#a897ff"} stopOpacity=".2" />
          <stop offset="100%" stopColor="#a897ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[30, 75, 120].map((y) => (
        <path key={y} d={`M0 ${y}H500`} stroke="#ffffff09" strokeDasharray="4 5" />
      ))}
      <path
        d="M0 135 L35 130 L70 137 L105 112 L140 116 L175 95 L210 100 L245 77 L280 82 L315 55 L350 63 L385 37 L420 40 L460 17 L500 10 L500 155H0Z"
        fill={`url(#${cyan ? "chartC" : "chartV"})`}
      />
      <path
        d="M0 135 L35 130 L70 137 L105 112 L140 116 L175 95 L210 100 L245 77 L280 82 L315 55 L350 63 L385 37 L420 40 L460 17 L500 10"
        stroke={cyan ? "#7bd4d4" : "#a897ff"}
        strokeWidth="2.5"
        fill="none"
      />
    </svg>
  );
}
