"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function PortalInput({
  name,
  label,
  type = "text",
  required = true,
  compact = false,
  placeholder,
  defaultValue,
  autoComplete,
  minLength,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  compact?: boolean;
  placeholder?: string;
  defaultValue?: string;
  autoComplete?: string;
  minLength?: number;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <label
      className={`block text-sm font-medium text-ink/75 ${compact ? "" : "mb-4"}`}
    >
      {label}
      <div className="relative mt-2">
        <input
          required={required}
          name={name}
          type={resolvedType}
          placeholder={placeholder}
          defaultValue={defaultValue}
          autoComplete={autoComplete}
          minLength={minLength}
          className={`field-control py-2.5 ${isPassword ? "pr-11" : ""}`}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 transition-colors hover:text-ink/70"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff className="h-[18px] w-[18px]" />
            ) : (
              <Eye className="h-[18px] w-[18px]" />
            )}
          </button>
        )}
      </div>
    </label>
  );
}
