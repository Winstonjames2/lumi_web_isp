"use client";

import { useState, useRef, useEffect, useId, useLayoutEffect, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";

export interface Option {
  label: string;
  value: string;
  disabled?: boolean;
}

interface CustomSelectProps {
  value: string;
  onChange: (val: string) => void;
  options: Option[];
  className?: string;
  style?: React.CSSProperties;
  name?: string;
  ariaLabel?: string;
  portal?: boolean;
}

export function CustomSelect({
  value,
  onChange,
  options,
  className = "",
  style,
  name,
  ariaLabel,
  portal = false,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const menuId = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const [position, setPosition] = useState<React.CSSProperties>({});

  useLayoutEffect(() => {
    if (!isOpen || !portal) return;
    function placeMenu() {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const below = window.innerHeight - rect.bottom;
      const above = rect.top;
      const upward = below < 240 && above > below;
      const maxHeight = Math.max(80, Math.min(240, (upward ? above : below) - 16));
      setPosition({ position: "fixed", left: Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)), width: Math.min(rect.width, window.innerWidth - 16),
        ...(upward ? { bottom: window.innerHeight - rect.top + 6 } : { top: rect.bottom + 6 }), maxHeight, zIndex: 2000 });
    }
    placeMenu();
    window.addEventListener("resize", placeMenu);
    window.addEventListener("scroll", placeMenu, true);
    return () => { window.removeEventListener("resize", placeMenu); window.removeEventListener("scroll", placeMenu, true); };
  }, [isOpen, portal]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node) && !menuRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    if (!isOpen) return;
    const list = listRef.current;
    const option = list?.querySelectorAll<HTMLElement>('[role="option"]')[activeIndex];
    if (!list || !option) return;
    // scrollIntoView also scrolls ancestors, including the portal page. Keep
    // automatic option navigation inside this dropdown's own scroll area.
    const viewport = list.getBoundingClientRect();
    const item = option.getBoundingClientRect();
    const top = viewport.top + list.clientTop;
    const bottom = top + list.clientHeight;
    if (item.top < top) list.scrollTop -= top - item.top;
    else if (item.bottom > bottom) list.scrollTop += item.bottom - bottom;
  }, [isOpen, activeIndex, position.maxHeight]);

  function openMenu() {
    setActiveIndex(Math.max(0, options.findIndex((option) => option.value === value && !option.disabled)));
    setIsOpen(true);
  }

  function choose(index: number) {
    const option = options[index];
    if (!option || option.disabled) return;
    onChange(option.value);
    setIsOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" || event.key === "Tab") { setIsOpen(false); if (event.key === "Escape") event.preventDefault(); return; }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (isOpen) choose(activeIndex); else openMenu();
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const enabled = options.map((option, index) => option.disabled ? -1 : index).filter((index) => index >= 0);
    if (!enabled.length) return;
    const current = enabled.indexOf(isOpen ? activeIndex : options.findIndex((option) => option.value === value));
    const next = event.key === "Home" ? enabled[0] : event.key === "End" ? enabled[enabled.length - 1] : current < 0 ? enabled[event.key === "ArrowUp" ? enabled.length - 1 : 0] : enabled[(current + (event.key === "ArrowUp" ? -1 : 1) + enabled.length) % enabled.length];
    setActiveIndex(next);
    setIsOpen(true);
  }

  const menu = isOpen ? (
        <div
          ref={menuRef}
          className={`${portal ? "" : "absolute mt-1"} z-50 w-full bg-white overflow-hidden`}
          style={{
            borderRadius: "0.75rem",
            border: "1px solid rgba(16, 24, 32, 0.14)",
            boxShadow: "0 20px 48px rgba(16, 24, 32, 0.12), 0 0 0 1px rgba(255, 58, 58, 0.05)",
            ...(portal ? position : {}),
          }}
        >
          <ul ref={listRef} id={menuId} role="listbox" aria-label={ariaLabel} style={{ maxHeight: portal ? position.maxHeight : 240, overflowY: "auto", overscrollBehavior: "contain", padding: "0.25rem", margin: 0, listStyle: "none" }}>
            {options.map((option, index) => (
              <li key={option.value} role="presentation">
                <button id={`${menuId}-${index}`} role="option" aria-selected={option.value === value} tabIndex={-1} type="button" disabled={option.disabled}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => { if (!option.disabled) setActiveIndex(index); }} onClick={() => choose(index)}
                  className={`w-full rounded-lg px-3 py-2.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${option.value === value ? "bg-lumi-red/[0.08] font-semibold text-lumi-red" : activeIndex === index ? "bg-black/[0.04] text-ink" : "text-ink"}`}
                >{option.label}</button>
              </li>
            ))}
          </ul>
        </div>
  ) : null;

  return (
    <div ref={ref} className={`relative ${className}`} style={style}>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={isOpen ? menuId : undefined}
        aria-activedescendant={isOpen ? `${menuId}-${activeIndex}` : undefined}
        onKeyDown={handleKeyDown}
        onClick={() => isOpen ? setIsOpen(false) : openMenu()}
        className="field-control"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          cursor: "pointer",
          padding: "0.75rem 0.875rem",
          minHeight: "2.75rem",
          textAlign: "left",
          fontSize: "0.875rem",
          boxSizing: "border-box",
        }}
      >
        <span className="block truncate">
          {selectedOption?.label || value}
        </span>
        <ChevronDown
          style={{ width: 16, height: 16, opacity: 0.5, flexShrink: 0 }}
        />
      </button>

      {portal && menu ? createPortal(menu, document.body) : menu}
    </div>
  );
}
