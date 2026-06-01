import React from "react";
import { cssVar } from "./theme";

export default function Button({
  children,
  variant = "primary",
  size = "md",
  disabled = false,
  onClick,
  style,
  ...rest
}) {
  const variants = {
    primary: { background: cssVar("--color-primary"), color: "#fff" },
    secondary: { background: cssVar("--color-border"), color: cssVar("--color-text") },
    danger: { background: cssVar("--color-danger"), color: "#fff" },
    ghost: { background: "transparent", color: cssVar("--color-primary") },
  };
  const sizes = {
    sm: { padding: "4px 12px", fontSize: 12 },
    md: { padding: "8px 16px", fontSize: 14 },
    lg: { padding: "12px 24px", fontSize: 16 },
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        border: "none",
        borderRadius: cssVar("--radius-sm"),
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        fontFamily: cssVar("--font-family"),
        fontWeight: 600,
        transition: "background 0.15s, color 0.15s",
        ...variants[variant],
        ...sizes[size],
        ...style,
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
