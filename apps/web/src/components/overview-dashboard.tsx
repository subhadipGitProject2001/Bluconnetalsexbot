"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { AdminSettingsPanel } from "@/components/admin-settings-panel";
import { useRouter } from "next/navigation";
import { Activity, ArrowUpRight, Bot, Check, ChevronDown, CircleHelp, Clock3, Command, Cpu, FileText, Gauge, Headphones, LifeBuoy, Menu, MessageSquareText, Search, Send, Settings2, ShieldCheck, Users, X } from "lucide-react";

type Health = {
  api: { status: string; uptimeSeconds: number };
  telegram: { tokenConfigured: boolean; botProcess: string; automationEnabled: boolean; mode: string; lastCheckedAt: string | null; lastSuccessfulRequestAt: string | null; recentFailures: number };
  dependencies: { postgres: string; ollama: string; valkey: string };
};
type BotCheck = { verified: boolean; bot: { id: number; first_name: string; username?: string; can_join_groups?: boolean; can_read_all_group_messages?: boolean }; checkedAt: string; process: string };

const navigation = [
  { title: "Workspace", items: [{ label: "Overview", icon: Gauge }, { label: "Live conversations", icon: MessageSquareText }, { label: "Telegram groups", icon: Users }, { label: "Advertisers", icon: Headphones }] },
  { title: "Intelligence", items: [{ label: "All offers", icon: Activity }, { label: "Offer intelligence", icon: Cpu }, { label: "Documents", icon: FileText }, { label: "AI assistant", icon: Bot }] },
  { title: "Administration", items: [{ label: "Approval queue", icon: Check }, { label: "Employees", icon: Users }, { label: "Knowledge base", icon: FileText }, { label: "System health", icon: ShieldCheck }, { label: "Settings", icon: Settings2 }, { label: "Admin accounts", icon: Users }] },
];

function StatePill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "positive" | "warning" }) {
  return <span className={`state-pill state-pill--${tone}`}><span className="state-dot" />{children}</span>;
}

function Metric({ label, value, note, icon: Icon }: { label: string; value: string; note: string; icon: typeof Activity }) {
  return <article className="metric-card"><div className="metric-top"><span>{label}</span><Icon aria-hidden="true" /></div><div className="metric-value">{value}</div><div className="metric-note">{note}</div></article>;
}

type AdministratorSummary = { id: string; name: string; email: string; createdAt: string };

export function OverviewDashboard({ initialAdministrators }: { initialAdministrators: AdministratorSummary[] }) {
  const [health, setHealth] = useState<Health | null>(null);
  const [check, setCheck] = useState<BotCheck | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<"Overview" | "Admin accounts">("Overview");
  const { data: session } = authClient.useSession();
  const router = useRouter();

  useEffect(() => {
    let live = true;
    fetch("/api/v1/system/health", { cache: "no-store" }).then((response) => response.json()).then((data: Health) => { if (live) setHealth(data); }).catch(() => { if (live) setHealth(null); });
    return () => { live = false; };
  }, []);

  async function testConnection() {
    setChecking(true);
    setError("");
    setCheck(null);
    try {
      const response = await fetch("/api/v1/telegram/test-connection", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? "Telegram verification failed.");
      setCheck(result as BotCheck);
      const refreshed = await fetch("/api/v1/system/health", { cache: "no-store" });
      setHealth(await refreshed.json());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Telegram verification failed.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <main className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar--open" : ""}`}>
        <a className="brand" href="#overview" aria-label="BluConnet Alex overview"><span className="brand-mark"><span /></span><span className="brand-copy"><strong>bluconnet</strong><small>ALEX INTELLIGENCE</small></span></a>
        <div className="workspace-switch"><span className="workspace-avatar">B</span><span><strong>BluConnet Media</strong><small>Advertiser relations</small></span><ChevronDown aria-hidden="true" /></div>
        <nav aria-label="Main navigation" className="side-nav">{navigation.map((section) => <div className="nav-section" key={section.title}><p>{section.title}</p>{section.items.map(({ label, icon: Icon }) => <button className={`nav-item ${activeSection === label ? "nav-item--active" : ""}`} key={label} type="button" aria-current={activeSection === label ? "page" : undefined} onClick={() => { if (label === "Overview" || label === "Admin accounts") { setActiveSection(label); setMenuOpen(false); } }}><Icon aria-hidden="true" /><span>{label}</span>{label === "Approval queue" && <span className="nav-count">0</span>}</button>)}</div>)}</nav>
        <div className="sidebar-bottom"><div className="plan-card"><div className="plan-icon"><Bot aria-hidden="true" /></div><strong>Human-first by design</strong><p>Automation remains off until an administrator enables it.</p><StatePill tone={health?.telegram.automationEnabled ? "warning" : "positive"}>{health?.telegram.automationEnabled ? "Automation enabled" : "Automation paused"}</StatePill></div><button className="profile-button" type="button" aria-label="Sign out" onClick={async () => { await authClient.signOut(); router.replace("/sign-in"); router.refresh(); }}><span className="profile-avatar">{session?.user.name.slice(0, 2).toUpperCase() ?? "AD"}</span><span><strong>{session?.user.name ?? "Administrator"}</strong><small>{session?.user.email ? `Admin ID · ${session.user.email}` : "Administrator account"}</small></span><Settings2 aria-hidden="true" /></button></div>
      </aside>
      {menuOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} type="button" />}
      <section className="main-column" id="overview">
        <header className="topbar"><button className="mobile-menu" type="button" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu /></button><div className="breadcrumb">Workspace <span>/</span> <strong>{activeSection}</strong></div><div className="topbar-actions"><button className="search-button" type="button"><Search aria-hidden="true" /><span>Search workspace</span><kbd>⌘ K</kbd></button><button className="icon-button" type="button" aria-label="Help"><CircleHelp /></button><span className="top-avatar" aria-hidden="true">{session?.user.name.slice(0, 2).toUpperCase() ?? "AD"}</span></div></header>
        {activeSection === "Admin accounts" ? (
          <div className="page-content"><AdminSettingsPanel initialAdministrators={initialAdministrators} /></div>
        ) : (
          <div className="page-content"><div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-mark" /> ADVERTISER RELATIONS <span className="heading-divider">/</span> OVERVIEW</div><h1>Good morning, team.</h1><p className="page-subtitle">A clear view of your operations, connections, and conversations.</p></div><div className="heading-actions"><button className="button button-secondary" type="button"><Clock3 /> Last 7 days <ChevronDown /></button><button className="button button-primary" type="button" onClick={testConnection} disabled={checking}><Send /> {checking ? "Checking Telegram…" : "Test Telegram"}</button></div></div>
          <div className="service-strip"><div className="service-intro"><span className="service-icon"><Activity /></span><div><strong>System overview</strong><small>Live service signals, not estimates</small></div></div><div className="service-statuses"><div><span>API</span><StatePill tone={health?.api.status === "online" ? "positive" : "warning"}>{health?.api.status ?? "Loading"}</StatePill></div><div><span>Telegram token</span><StatePill tone={health?.telegram.tokenConfigured ? "positive" : "warning"}>{health?.telegram.tokenConfigured ? "Configured" : "Not configured"}</StatePill></div><div><span>Bot process</span><StatePill tone={health?.telegram.botProcess === "online" ? "positive" : "warning"}>{health?.telegram.botProcess === "online" ? "Running" : "Not verified"}</StatePill></div><div><span>AI automation</span><StatePill tone={health?.telegram.automationEnabled ? "warning" : "positive"}>{health?.telegram.automationEnabled ? "Enabled" : "Disabled"}</StatePill></div></div></div>
          {(error || check) && <div className={`telegram-result ${error ? "telegram-result--error" : "telegram-result--success"}`} role="status">{error ? <><span><strong>Connection check failed</strong><small>{error}</small></span><button onClick={() => setError("")} type="button" aria-label="Dismiss error"><X /></button></> : <><span><strong>Telegram verified — {check?.bot.first_name}{check?.bot.username ? ` (@${check.bot.username})` : ""}</strong><small>Bot ID {check?.bot.id} · Group joining {check?.bot.can_join_groups ? "available" : "not reported"} · Polling process remains unverified</small></span><Check aria-hidden="true" /></>}</div>}
          <div className="section-heading"><div><h2>Today at a glance</h2><p>Operational counts from connected sources</p></div><button className="text-button" type="button">View activity <ArrowUpRight /></button></div>
          <div className="metrics-grid"><Metric label="Active conversations" value="—" note="Database connection required" icon={MessageSquareText} /><Metric label="Waiting for an employee" value="—" note="No conversation data connected" icon={Users} /><Metric label="Human-handled" value="—" note="No conversation data connected" icon={Headphones} /><Metric label="Pending approvals" value="—" note="No approval records connected" icon={Check} /></div>
          <div className="content-grid"><section className="panel conversation-panel"><div className="panel-heading"><div><h2>Conversation pulse</h2><p>Recent activity across authorized advertiser groups</p></div><button className="icon-button" aria-label="Conversation options" type="button"><Command /></button></div><div className="empty-chart"><div className="chart-lines"><span /><span /><span /><span /><span /></div><div className="empty-chart-message"><span className="empty-icon"><MessageSquareText /></span><strong>Waiting for your first conversation</strong><p>Authorize an advertiser group after confirming its owner&apos;s permission. Messages will appear here once stored.</p><button className="text-button" type="button">Review Telegram setup <ArrowUpRight /></button></div><div className="chart-axis"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div></div></section>
            <section className="panel connections-panel"><div className="panel-heading"><div><h2>Connections</h2><p>Infrastructure availability</p></div><span className="live-label"><span />LIVE</span></div><div className="connection-list">{[{ name: "Telegram Bot API", detail: health?.telegram.lastSuccessfulRequestAt ? `Verified ${new Date(health.telegram.lastSuccessfulRequestAt).toLocaleTimeString()}` : health?.telegram.tokenConfigured ? "Token set · not tested" : "Token not configured", icon: Send, ok: Boolean(health?.telegram.lastSuccessfulRequestAt) }, { name: "PostgreSQL", detail: health?.dependencies.postgres === "configured_not_probed" ? "Configured · not probed" : "Not configured", icon: Activity, ok: health?.dependencies.postgres === "configured_not_probed" }, { name: "Ollama", detail: health?.dependencies.ollama === "configured_not_probed" ? "Configured · not probed" : "Not configured", icon: Cpu, ok: false }, { name: "Valkey", detail: health?.dependencies.valkey === "configured_not_probed" ? "Configured · not probed" : "Not configured", icon: Activity, ok: false }].map(({ name, detail, icon: Icon, ok }) => <div className="connection-row" key={name}><span className="connection-icon"><Icon /></span><span className="connection-copy"><strong>{name}</strong><small>{detail}</small></span><span className={`connection-state ${ok ? "connection-state--ok" : ""}`}><i />{ok ? "Connected" : "Unavailable"}</span></div>)}</div><div className="connection-footnote"><ShieldCheck /> A successful token check does not confirm a running bot worker.</div></section></div>
          <div className="lower-grid"><section className="panel setup-panel"><div className="panel-heading"><div><h2>Phase 1 setup</h2><p>Build the foundation for safe operations</p></div><span className="completion">1 <span>/</span> 4</span></div><div className="setup-steps"><div className="setup-step setup-step--done"><span className="step-check"><Check /></span><span><strong>Workspace initialized</strong><small>Web console and service API</small></span><span className="step-status">READY</span></div><div className="setup-step"><span className="step-number">02</span><span><strong>Verify Telegram credentials</strong><small>Test the configured bot token</small></span><button type="button" onClick={testConnection} disabled={checking} className="small-action">Test now <ArrowUpRight /></button></div><div className="setup-step"><span className="step-number">03</span><span><strong>Register internal employees</strong><small>Numeric Telegram ID allowlist</small></span><StatePill>Next</StatePill></div><div className="setup-step"><span className="step-number">04</span><span><strong>Authorize a test chat</strong><small>Keep production automation disabled</small></span><StatePill>Next</StatePill></div></div></section>
            <aside className="note-panel"><div className="note-icon"><LifeBuoy /></div><div><span className="eyebrow">HUMAN PRIORITY</span><h2>People lead every conversation.</h2><p>Automated replies are off by default. A bot token check never starts polling or enables AI response automation.</p><button className="note-link" type="button">Read the operating policy <ArrowUpRight /></button></div></aside></div>
          <footer className="page-footer"><span>BLUCONNET ALEX AI <span>·</span> VIRTUAL ADVERTISER RELATIONS ASSISTANT</span><span>Phase 1 foundation <span>·</span> {health?.api.status === "online" ? `API uptime ${Math.floor(health.api.uptimeSeconds / 60)}m` : "API status unavailable"}</span></footer>
        </div>
        )}
      </section>
    </main>
  );
}
