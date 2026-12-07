"use client";

import { KeyboardEvent, useRef, useState } from "react";
import { Logo } from "./Footer";

const items = ["Home", "About", "Work", "Projects", "Contact"];

export function Nav() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  const closeMenuOnEscape = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !open) return;
    setOpen(false);
    toggle.current?.focus();
  };

  return (
    <header className="nav-shell" onKeyDown={closeMenuOnEscape}>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <nav className="nav wrap" aria-label="Main navigation">
        <Logo />
        <div id="main-menu" className={`nav-links ${open ? "open" : ""}`}>
          {items.map((item, index) => (
            <a
              key={item}
              href={`/#${item.toLowerCase()}`}
              className={index === 0 ? "active" : ""}
              onClick={() => setOpen(false)}
            >
              <span>0{index + 1}</span>
              {item}
            </a>
          ))}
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
