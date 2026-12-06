"use client";

import { useState } from "react";
import { Logo } from "./Footer";

const items = ["Home", "About", "Work", "Projects", "Contact"];

export function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav-shell">
      <nav className="nav wrap" aria-label="Main navigation">
        <Logo />
        <div className={`nav-links ${open ? "open" : ""}`}>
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
          className={`menu-toggle ${open ? "open" : ""}`}
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
      </nav>
    </header>
  );
}
