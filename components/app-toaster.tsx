"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Toaster } from "react-hot-toast";

export default function AppToaster() {
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    // Native modal dialogs sit above all z-index layers. Move the single toaster
    // into the active dialog so wishlist notifications remain visible and audible.
    const updateHost = () => {
      const dialogs = document.querySelectorAll<HTMLDialogElement>("dialog[open]");
      setHost(dialogs.item(dialogs.length - 1) ?? document.body);
    };
    updateHost();
    const observer = new MutationObserver(updateHost);
    observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
    return () => observer.disconnect();
  }, []);

  if (!host) return null;
  return createPortal(<div><Toaster position="top-center" toastOptions={{
    duration: 3500,
    style: { background: "#EEEAF2", color: "#44354B", border: "1px solid #D0CADF", fontSize: "14px" },
    success: { iconTheme: { primary: "#6E6175", secondary: "#EEEAF2" } },
    error: { duration: 5000 },
  }} /></div>, host);
}
