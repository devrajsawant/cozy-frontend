"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "./auth-provider";
import Icon from "./icon";

export default function AccountMenu({ onNavigate }: { onNavigate: () => void }) {
  const { session, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const loggingOut = useRef(false);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  if (!session) return null;
  const name = session.user.first_name.trim() || session.user.last_name.trim() || "My account";
  const fullName = `${session.user.first_name} ${session.user.last_name}`.trim() || "My account";

  async function logout() {
    if (loggingOut.current) return;
    loggingOut.current = true;
    setPending(true);
    try {
      await signOut();
      onNavigate();
    } finally {
      loggingOut.current = false;
      setPending(false);
      setOpen(false);
    }
  }

  return (
    <div ref={container} className="relative min-w-0" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
    }}>
      <button ref={trigger} type="button" aria-expanded={open} aria-controls="customer-dropdown" aria-label={`${fullName}, account options`} title={fullName} onClick={() => setOpen(!open)} className="nav-type flex min-h-11 items-center gap-2 text-[#44354B] hover:text-[#88758E]">
        <span className="max-w-20 truncate sm:max-w-36">{name}</span>
        <Icon name="chevron" className={`h-3.5 w-3.5 shrink-0 transition-transform motion-reduce:transition-none ${open ? "-rotate-90" : "rotate-90"}`} />
      </button>
      {open && <div id="customer-dropdown" className="absolute right-0 top-full z-50 mt-2 w-48 border border-[#D0CADF] bg-[#EEEAF2] p-2 text-sm text-[#44354B] shadow-lg shadow-[#44354B]/10">
        <Link href="/login" onClick={() => { setOpen(false); onNavigate(); }} className="block px-4 py-3 hover:bg-[#DED9E9] focus-visible:bg-[#DED9E9]">My account</Link>
        <button type="button" disabled={pending} onClick={() => void logout()} className="mt-1 block w-full border-t border-[#D0CADF] px-4 py-3 text-left hover:bg-[#DED9E9] focus-visible:bg-[#DED9E9] disabled:cursor-wait disabled:opacity-60">
          {pending ? "Logging out…" : "Log out"}
        </button>
      </div>}
    </div>
  );
}
