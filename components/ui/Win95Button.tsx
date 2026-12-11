// ── 크기 변형 ──
const SIZE_CLASS = {
  lg: "px-3 py-0.5 text-system-body",
  md: "px-2 py-0.5 text-system-caption",
  sm: "win95-btn",
};

// ── 굵기 변형 ──
const WEIGHT_CLASS = {
  medium: "font-medium",
  bold: "font-bold",
};

function cx(...args: (string | undefined | false)[]) {
  return args.filter(Boolean).join(" ");
}

type Win95ButtonBasePropsType = {
  size?: "lg" | "md" | "sm";
  weight?: "medium" | "bold";
  active?: boolean;
  className?: string;
  children: React.ReactNode;
};

type Win95LinkTargetType = { href: string };
type Win95ButtonTargetType = { href?: never };
type Win95LinkPropsType = Win95LinkTargetType & React.AnchorHTMLAttributes<HTMLAnchorElement>;
type Win95NativeButtonPropsType = Win95ButtonTargetType & React.ButtonHTMLAttributes<HTMLButtonElement>;
type Win95ButtonPropsType = Win95ButtonBasePropsType & (Win95LinkPropsType | Win95NativeButtonPropsType);

export default function Win95Button({
  size = "md",
  weight = "medium",
  active = false,
  className,
  children,
  ...rest
}: Win95ButtonPropsType) {
  const classes = cx(
    active ? "win95-sunken" : "win95-raised",
    "bg-gray-300 cursor-pointer disabled:opacity-50 whitespace-nowrap",
    SIZE_CLASS[size],
    WEIGHT_CLASS[weight],
    className
  );
  if ("href" in rest && rest.href !== undefined) {
    return <a className={classes} {...rest}>{children}</a>;
  }
  return <button className={classes} {...rest}>{children}</button>;
}
