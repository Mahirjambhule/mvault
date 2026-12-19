import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutGrid, FolderOpen, LogOut, Palette, Check } from "lucide-react";

import TextWorkspace from "./components/workspace/TextWorkspace";
import FilesSection from "./components/files/FilesSection";
import AuthGateway from "./components/auth/AuthGateway";

const navItems = [
  { id: "workspace", label: "Workspace", detail: "Your notes", icon: LayoutGrid },
  { id: "files", label: "Vault", detail: "Your files", icon: FolderOpen },
];

const themeOptions = [
  { id: "green", label: "Green", swatch: "#b9d99f" },
  { id: "blue", label: "Blue", swatch: "#48cae4" },
  { id: "white", label: "White", swatch: "#f4f6f2" },
];

function BrandMark() {
  return (
    <div className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 2 9 5-9 5-9-5 9-5Z" />
        <path d="m3 12 9 5 9-5M3 17l9 5 9-5" />
      </svg>
    </div>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [currentTab, setCurrentTab] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("tab") || "workspace";
  });
  const [theme, setTheme] = useState(() => localStorage.getItem("mvault_theme") || "green");
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("mvault_theme", theme);
  }, [theme]);

  useEffect(() => {
    if (localStorage.getItem("mvault_token")) setIsAuthenticated(true);
    setCheckingAuth(false);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    const syncTabFromURL = () => {
      setCurrentTab(new URLSearchParams(window.location.search).get("tab") || "workspace");
    };
    const params = new URLSearchParams(window.location.search);
    if (!params.has("tab")) {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", currentTab);
      window.history.replaceState({}, "", url);
    }
    window.addEventListener("popstate", syncTabFromURL);
    return () => window.removeEventListener("popstate", syncTabFromURL);
  }, [isAuthenticated, currentTab]);

  const handleTabChange = (tabId) => {
    if (currentTab === tabId) return;
    setCurrentTab(tabId);
    const url = new URL(window.location.href);
    url.searchParams.delete("preview");
    url.searchParams.delete("note");
    url.searchParams.set("tab", tabId);
    window.history.pushState({}, "", url);
  };

  const handleLogout = () => {
    localStorage.removeItem("mvault_token");
    sessionStorage.removeItem("mvault_session_active");
    window.history.replaceState({}, "", window.location.origin);
    setCurrentTab("workspace");
    setIsAuthenticated(false);
  };

  if (checkingAuth) return <div className="loading-screen"><BrandMark /><span>Opening your private space</span></div>;
  if (!isAuthenticated) return <AuthGateway onAuthSuccess={() => setIsAuthenticated(true)} />;

  return (
    <div className="app-shell">
      <main className="main-panel">
        <header className="topbar">
          <a className="brand-lockup" href="?tab=workspace" onClick={(event) => { event.preventDefault(); handleTabChange("workspace"); }}>
            <BrandMark />
            <span className="brand-name">mvault<span className="brand-period">.</span><small>PERSONAL CLOUD</small></span>
          </a>
          <nav className="top-nav" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button key={item.id} onClick={() => handleTabChange(item.id)} className={`top-nav-item ${isActive ? "active" : ""}`} aria-current={isActive ? "page" : undefined}>
                  <Icon size={16} strokeWidth={1.8} />
                  <span>{item.label}</span>
                  {isActive && <motion.span layoutId="active-nav" className="top-nav-indicator" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                </button>
              );
            })}
          </nav>
          <div className="topbar-right">
            <div className="theme-switcher">
              <button className="theme-trigger" onClick={() => setThemeMenuOpen((open) => !open)} aria-haspopup="true" aria-expanded={themeMenuOpen} aria-label="Choose appearance theme">
                <Palette size={15} />
                <span>Theme</span>
                <span className={`theme-current-swatch theme-swatch-${theme}`} />
              </button>
              {themeMenuOpen && (
                <div className="theme-menu" role="group" aria-label="Appearance themes">
                  <span className="theme-menu-title">Choose a theme</span>
                  {themeOptions.map((option) => (
                    <button key={option.id} className={`theme-option ${theme === option.id ? "selected" : ""}`} onClick={() => { setTheme(option.id); setThemeMenuOpen(false); }} aria-pressed={theme === option.id}>
                      <span className={`theme-option-swatch theme-swatch-${option.id}`} style={{ "--swatch-color": option.swatch }} />
                      <span>{option.label}</span>
                      {theme === option.id && <Check size={14} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <span className="topbar-divider" />
            <span className="avatar">M</span>
            <span className="account-copy"><strong>My workspace</strong><small>Personal account</small></span>
            <button className="lock-button" onClick={handleLogout} title="Lock workspace" aria-label="Lock workspace"><LogOut size={16} /></button>
          </div>
        </header>
        <section className="content-area">
          <AnimatePresence mode="wait">
            <motion.div key={currentTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.18 }} className="content-transition">
              {currentTab === "workspace" ? <TextWorkspace /> : <FilesSection />}
            </motion.div>
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}
