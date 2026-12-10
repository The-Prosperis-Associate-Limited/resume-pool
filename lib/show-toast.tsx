import { AlertTriangle, Check, Info, Loader2, X } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { toast } from "sonner";

type ToastType = "error" | "success" | "warning" | "info" | "loading";

const STYLE: CSSProperties = {
  background: "var(--foreground)",
  border: "0",
  color: "white",
  borderRadius: "14px",
  boxShadow: "var(--shadow-float)",
  fontWeight: 600,
  fontSize: "13.5px",
  gap: "10px",
};

const dot = (background: string, child: ReactNode) => (
  <span className="grid size-5.5 shrink-0 place-items-center rounded-full text-white" style={{ background }}>
    {child}
  </span>
);

const ICONS: Record<ToastType, ReactNode> = {
  success: dot("var(--brand-500)", <Check className="size-3" strokeWidth={3.5} />),
  error: dot("var(--destructive)", <X className="size-3" strokeWidth={3.5} />),
  warning: dot("var(--highlight)", <AlertTriangle className="size-3" strokeWidth={3} />),
  info: dot("var(--info)", <Info className="size-3" strokeWidth={3} />),
  loading: <Loader2 className="text-brand-300 size-5 animate-spin" />,
};

export const showToast = (type: ToastType, message: string) => {
  toast.dismiss();
  toast[type](message, { icon: ICONS[type], style: STYLE });
};
