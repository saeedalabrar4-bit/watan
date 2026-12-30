import React from "react";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export const buttonVariants = () => "";

function makeTag(tag: keyof JSX.IntrinsicElements) {
  return React.forwardRef<any, any>(
    ({ className = "", variant, size, asChild, open, onOpenChange, ...props }, ref) => {
      if (asChild && React.isValidElement(props.children)) {
        return React.cloneElement(props.children as React.ReactElement<any>, {
          ref,
          ...props,
          children: (props.children as React.ReactElement<any>).props.children,
        });
      }
      return React.createElement(tag, { ref, className, ...props });
    }
  );
}

export const Button = makeTag("button");
export const Input = makeTag("input");
export const Label = makeTag("label");
export const Textarea = makeTag("textarea");
export const Badge = makeTag("span");
export const Card = makeTag("div");
export const CardHeader = makeTag("div");
export const CardTitle = makeTag("h3");
export const CardDescription = makeTag("p");
export const CardContent = makeTag("div");
export const CardFooter = makeTag("div");
export const Separator = makeTag("hr");
export const Progress = ({ value = 0, className = "" }: any) => (
  <div className={className} style={{ width: "100%", height: 8, background: "#e5e7eb", borderRadius: 999 }}>
    <div style={{ width: `${Math.min(100, Math.max(0, Number(value) || 0))}%`, height: "100%", background: "#0f766e", borderRadius: 999 }} />
  </div>
);

const DialogCtx = React.createContext<{ open: boolean; setOpen: (v: boolean) => void }>({
  open: false,
  setOpen: () => {},
});

export function Dialog({ open: controlled, onOpenChange, children }: any) {
  const [inner, setInner] = React.useState(false);
  const open = controlled !== undefined ? controlled : inner;
  const setOpen = (v: boolean) => {
    setInner(v);
    onOpenChange?.(v);
  };
  return <DialogCtx.Provider value={{ open, setOpen }}>{children}</DialogCtx.Provider>;
}
export const Sheet = Dialog;

export function DialogTrigger({ children, asChild }: any) {
  const { setOpen } = React.useContext(DialogCtx);
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      onClick: (e: any) => {
        (children as React.ReactElement<any>).props.onClick?.(e);
        setOpen(true);
      },
    });
  }
  return <span onClick={() => setOpen(true)}>{children}</span>;
}
export const SheetTrigger = DialogTrigger;

export function DialogContent({ children, className = "" }: any) {
  const { open, setOpen } = React.useContext(DialogCtx);
  if (!open) return null;
  return (
    <div
      onClick={() => setOpen(false)}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={className}
        style={{ background: "#fff", borderRadius: 12, padding: 20, maxWidth: 680, width: "100%", maxHeight: "90vh", overflowY: "auto" }}
      >
        {children}
      </div>
    </div>
  );
}
export const SheetContent = DialogContent;
export const DialogHeader = makeTag("div");
export const DialogFooter = makeTag("div");
export const DialogTitle = makeTag("h2");
export const DialogDescription = makeTag("p");
export const SheetHeader = DialogHeader;
export const SheetTitle = DialogTitle;
export const SheetDescription = DialogDescription;

export const Select = ({ value, onValueChange, children }: any) => (
  <select value={value ?? ""} onChange={(e) => onValueChange?.(e.target.value)} style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #d1d5db" }}>
    {children}
  </select>
);
export const SelectTrigger = ({ children }: any) => <>{children}</>;
export const SelectValue = ({ placeholder }: any) => <option value="">{placeholder ?? ""}</option>;
export const SelectContent = ({ children }: any) => <>{children}</>;
export const SelectItem = ({ value, children }: any) => <option value={value}>{children}</option>;

export const Tabs = makeTag("div");
export const TabsList = makeTag("div");
export const TabsTrigger = makeTag("button");
export const TabsContent = makeTag("div");
export const TooltipProvider = ({ children }: any) => <>{children}</>;
export const Tooltip = ({ children }: any) => <>{children}</>;
export const TooltipTrigger = ({ children }: any) => <>{children}</>;
export const TooltipContent = ({ children }: any) => <>{children}</>
