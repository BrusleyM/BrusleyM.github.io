"use client";

import { FocusEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { Logo } from "./Footer";
import { useActiveSection } from "./useActiveSection";
import { useSlidingLine } from "./useSlidingLine";

const items = ["Home", "About", "Expertise", "Work", "Projects", "Contact"];
const sections = items.map((item) => item.toLowerCase());

export function Nav() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const active = useActiveSection(sections);
  const line = useSlidingLine(menu, active);

  useEffect(() => {
    if (open) menu.current?.querySelector("a")?.focus();
  }, [open]);

  const closeMenuWhenFocusLeaves = (event: FocusEvent<HTMLElement>) => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  };

  const closeMenuOnEscape = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !open) return;
    setOpen(false);
    toggle.current?.focus();
  };

  return (
    <header className="nav-shell" onKeyDown={closeMenuOnEscape} onBlur={closeMenuWhenFocusLeaves}>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <nav className="nav wrap" aria-label="Main navigation">
        <Logo />
        <div ref={menu} id="main-menu" className={`nav-links ${open ? "open" : ""}`}>
          {items.map((item, index) => (
            <a
              key={item}
              href={`/#${sections[index]}`}
              className={sections[index] === active ? "active" : ""}
              aria-current={sections[index] === active ? "location" : undefined}
              onClick={() => setOpen(false)}
            >
              <span>0{index + 1}</span>
              {item}
            </a>
          ))}
          <span ref={line} className="nav-line" aria-hidden="true" />
        </div>
        <button
          ref={toggle}
          className={`menu-toggle ${open ? "open" : ""}`}
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={open}
          aria-controls="main-menu"
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
      </nav>
    </header>
  );
}
