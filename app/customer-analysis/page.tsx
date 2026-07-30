"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Event = {
  article_id: string;
  title: string;
  organization: string;
  published_date: string;
  year: number | null;
  url: string;
  customer_relevance: "direct_customer" | "competitor" | "industry_only";
  relevance_score: number;
  importance_level: "high" | "medium" | "low";
  primary_category: string;
  packaging_relevance_score: number;
  report_countries: string[];
  source_name: string;
};

type PriorityAction = {
  title: string;
  companies: string[];
  event_type: string;
  commercial_implication_en: string;
  packaging_angle_en: string;
  recommended_next_step_en: string;
  priority: "high" | "medium" | "low";
  evidence_article_ids: string[];
};

type Theme = {
  name: string;
  summary: string;
  evidence_article_ids: string[];
};

type Report = {
  editorial_status: "draft" | "approved";
  report_metadata: { coverage_period: string; source_evidence_count: number };
  executive_summary: string;
  priority_actions: PriorityAction[];
  opportunity_themes: Theme[];
};

const roleLabels: Record<Event["customer_relevance"], string> = {
  direct_customer: "Customer",
  competitor: "Competitor",
  industry_only: "Industry context",
};

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.valueOf())
    ? value
    : new Intl.DateTimeFormat("en", { year: "numeric", month: "short", day: "numeric" }).format(date);
}

export default function CustomerAnalysisPage() {
  const [report, setReport] = useState<Report | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [company, setCompany] = useState("All companies");
  const [year, setYear] = useState("All years");
  const [role, setRole] = useState("All roles");
  const [category, setCategory] = useState("All categories");
  const [importance, setImportance] = useState("All importance levels");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    Promise.all([
      fetch(`${basePath}/customer-analysis/report.json`).then((response) => response.json()),
      fetch(`${basePath}/customer-analysis/events.json`).then((response) => response.json()),
    ]).then(([nextReport, nextEvents]) => {
      setReport(nextReport as Report);
      setEvents(nextEvents as Event[]);
    });
  }, []);

  const evidenceById = useMemo(
    () => new Map(events.map((item) => [item.article_id, item])),
    [events],
  );
  const companies = useMemo(
    () => ["All companies", ...Array.from(new Set(events.map((item) => item.organization).filter(Boolean))).sort()],
    [events],
  );
  const years = useMemo(
    () => ["All years", ...Array.from(new Set(events.map((item) => item.year).filter(Boolean))).sort((a, b) => Number(b) - Number(a)).map(String)],
    [events],
  );
  const categories = useMemo(
    () => ["All categories", ...Array.from(new Set(events.map((item) => item.primary_category).filter(Boolean))).sort()],
    [events],
  );
  const filteredEvents = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return events
      .filter((item) => company === "All companies" || item.organization === company)
      .filter((item) => year === "All years" || String(item.year) === year)
      .filter((item) => role === "All roles" || item.customer_relevance === role)
      .filter((item) => category === "All categories" || item.primary_category === category)
      .filter((item) => importance === "All importance levels" || item.importance_level === importance)
      .filter((item) => !needle || `${item.title} ${item.organization} ${item.primary_category}`.toLowerCase().includes(needle))
      .sort((a, b) => b.relevance_score - a.relevance_score || b.published_date.localeCompare(a.published_date));
  }, [category, company, events, importance, query, role, year]);

  const directCustomers = events.filter((item) => item.customer_relevance === "direct_customer").length;
  const competitors = events.filter((item) => item.customer_relevance === "competitor").length;

  return (
    <main className="ca-page" lang="en">
      <header className="ca-hero">
        <nav className="topbar">
          <Link className="brand" href="/"><span className="brand-mark">SEA</span> MedTech Intelligence</Link>
          <div className="nav-links"><Link href="/">Monthly Report</Link><a href="#actions">Priority Actions</a><a href="#explorer">Company Explorer</a></div>
        </nav>
        <div className="ca-hero-inner">
          <div>
            <p className="eyebrow">CUSTOMER &amp; COMPETITOR INTELLIGENCE</p>
            <h1>Customer<br />Analysis</h1>
            <p className="ca-lede">An action-first view of customer moves, competitive pressure and evidence-backed packaging conversations for sales and business development.</p>
          </div>
          <aside className="ca-issue">
            <span>Coverage</span>
            <strong>{report?.report_metadata.coverage_period || "2025–2026"}</strong>
            <span>{report?.report_metadata.source_evidence_count || 194} priority evidence records</span>
            <em>{report?.editorial_status === "approved" ? "Editorially approved" : "AI draft · editorial review pending"}</em>
          </aside>
        </div>
      </header>

      <section className="content ca-overview" id="overview">
        <div className="section-heading"><div><p className="kicker">EXECUTIVE VIEW</p><h2>Where commercial momentum is shifting</h2></div><p>Every action links back to the source evidence used to form it.</p></div>
        <div className="ca-metrics">
          <div><strong>{events.length || 240}</strong><span>source-linked events</span></div>
          <div><strong>{directCustomers || 83}</strong><span>customer actions</span></div>
          <div><strong>{competitors || 111}</strong><span>competitor moves</span></div>
          <div><strong>{report?.priority_actions.length || 10}</strong><span>priority actions</span></div>
        </div>
        <article className="ca-summary"><p className="kicker">EXECUTIVE SUMMARY</p><p>{report?.executive_summary || "Loading the source-grounded customer analysis…"}</p></article>
      </section>

      <section className="ca-actions" id="actions">
        <div className="content">
          <div className="section-heading light"><div><p className="kicker">SALES &amp; BD FOLLOW-UP</p><h2>Priority Actions</h2></div><p>10 distinct, evidence-linked actions selected from direct-customer and competitor events.</p></div>
          <div className="ca-action-grid">
            {(report?.priority_actions || []).map((action, index) => {
              const evidence = action.evidence_article_ids.map((id) => evidenceById.get(id)).filter(Boolean) as Event[];
              return <article className="ca-action-card" key={action.title}>
                <div className="ca-action-top"><span>{String(index + 1).padStart(2, "0")}</span><b className={`ca-priority ${action.priority}`}>{action.priority}</b></div>
                <p className="ca-company">{action.companies.join(" · ")}</p><h3>{action.title}</h3><p>{action.commercial_implication_en}</p>
                {action.packaging_angle_en && <p className="ca-packaging"><strong>Packaging angle</strong>{action.packaging_angle_en}</p>}
                <p className="ca-next"><strong>Next step</strong>{action.recommended_next_step_en}</p>
                <div className="ca-evidence">{evidence.map((item) => <a key={item.article_id} href={item.url} target="_blank" rel="noreferrer">Source: {item.organization || item.source_name} ↗</a>)}</div>
              </article>;
            })}
          </div>
        </div>
      </section>

      <section className="content ca-themes">
        <div className="section-heading"><div><p className="kicker">PATTERNS ACROSS ACCOUNTS</p><h2>Opportunity Themes</h2></div><p>Theme summaries are analytical framing; source links remain the decision record.</p></div>
        <div className="ca-theme-grid">{(report?.opportunity_themes || []).map((theme) => <article key={theme.name}><h3>{theme.name}</h3><p>{theme.summary}</p><span>{theme.evidence_article_ids.length} linked sources</span></article>)}</div>
      </section>

      <section className="content ca-explorer" id="explorer">
        <div className="section-heading"><div><p className="kicker">SOURCE-LINKED EVIDENCE</p><h2>Company Explorer</h2></div><p>{filteredEvents.length} events shown</p></div>
        <div className="ca-filters">
          <label><span>Company</span><select value={company} onChange={(event) => setCompany(event.target.value)}>{companies.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label><span>Year</span><select value={year} onChange={(event) => setYear(event.target.value)}>{years.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label><span>Role</span><select value={role} onChange={(event) => setRole(event.target.value)}><option>All roles</option><option value="direct_customer">Customer</option><option value="competitor">Competitor</option><option value="industry_only">Industry context</option></select></label>
          <label><span>Event type</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label><span>Importance</span><select value={importance} onChange={(event) => setImportance(event.target.value)}><option>All importance levels</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label>
          <label className="ca-search"><span>Search</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Company, product, or event…" /></label>
        </div>
        <div className="ca-event-list">{filteredEvents.map((item) => <article className="ca-event" key={item.article_id}><div><span className="ca-date">{dateLabel(item.published_date)}</span><span className={`ca-role ${item.customer_relevance}`}>{roleLabels[item.customer_relevance]}</span></div><div><p>{item.organization}</p><h3>{item.title}</h3><div className="ca-event-meta"><span>{item.primary_category}</span><span>R {item.relevance_score}/20</span>{item.packaging_relevance_score > 0 && <span>P {item.packaging_relevance_score}/5</span>}</div></div><a href={item.url} target="_blank" rel="noreferrer">View source ↗</a></article>)}{!filteredEvents.length && <div className="empty">No source-linked events match this selection.</div>}</div>
      </section>

      <footer><div><strong>SEA MedTech Intelligence</strong><br />Customer analysis · source-linked evidence</div><p>AI-assisted draft. Verify commercial decisions against the linked source.</p><a href="#overview">Back to top ↑</a></footer>
    </main>
  );
}
