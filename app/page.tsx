"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Article = {
  article_id: string;
  title: string;
  source_name: string;
  organization: string;
  published_date: string;
  url: string;
  report_countries: string[];
  primary_category: string;
  summary_cn: string;
  one_sentence_takeaway: string;
  why_it_matters: string;
  relevance_score: number;
  importance_level: string;
  packaging_relevance_score: number;
  packaging_relevance: string;
  packaging_relevance_reason: string;
  packaging_materials: string[];
  packaging_forms: string[];
  sterilization_methods: string[];
};

const countries = [
  "All markets",
  "Singapore",
  "Malaysia",
  "Thailand",
  "Indonesia",
  "Vietnam",
  "Philippines",
  "Regional / Global",
];

const countryLabel: Record<string, string> = {
  Singapore: "新加坡",
  Malaysia: "马来西亚",
  Thailand: "泰国",
  Indonesia: "印度尼西亚",
  Vietnam: "越南",
  Philippines: "菲律宾",
};

const categoryLabel: Record<string, string> = {
  product_approval_launch: "产品获批与上市",
  clinical_registration_progress: "临床与注册进展",
  overseas_market_access: "出口与海外准入",
  commercialization_channels: "商业化与渠道",
  financing_ma_strategic_cooperation: "融资、并购与合作",
  manufacturing_capacity_supply_chain: "制造、产能与供应链",
  sales_scale_market_size: "销售规模与市场",
  packaging_sterile_supply_opportunity: "包装与无菌供应链机会",
  other: "其他",
};

const categoryOrder = Object.keys(categoryLabel);

function normalizedCategory(article: Article) {
  return categoryOrder.includes(article.primary_category) ? article.primary_category : "other";
}

function articleCountry(article: Article) {
  return article.report_countries.length
    ? article.report_countries
    : ["Regional / Global"];
}

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [country, setCountry] = useState("All markets");
  const [category, setCategory] = useState("All categories");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    fetch(`${basePath}/report-data.json`)
      .then((response) => response.json())
      .then((data: Article[]) =>
        setArticles(
          data.map((article) => ({
            ...article,
            primary_category: normalizedCategory(article),
          })),
        ),
      );
  }, []);

  const categories = ["All categories", ...categoryOrder];

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return articles
      .filter((item) => country === "All markets" || articleCountry(item).includes(country))
      .filter((item) => category === "All categories" || item.primary_category === category)
      .filter((item) =>
        !needle ||
        `${item.title} ${item.summary_cn} ${item.source_name} ${item.primary_category}`
          .toLowerCase()
          .includes(needle),
      )
      .sort(
        (a, b) =>
          b.relevance_score - a.relevance_score ||
          b.packaging_relevance_score - a.packaging_relevance_score ||
          b.published_date.localeCompare(a.published_date),
      );
  }, [articles, country, category, query]);

  const topSignals = useMemo(
    () =>
      [...articles]
        .sort(
          (a, b) =>
            b.packaging_relevance_score - a.packaging_relevance_score ||
            b.relevance_score - a.relevance_score,
        )
        .slice(0, 6),
    [articles],
  );

  const packagingCount = articles.filter((item) => item.packaging_relevance === "high").length;
  const highPriority = articles.filter((item) => item.importance_level === "high").length;

  return (
    <main>
      <header className="hero" id="top">
        <nav className="topbar">
          <div className="brand"><span className="brand-mark">SEA</span> MedTech Intelligence</div>
          <div className="nav-links">
            <a href="#overview">Monthly Report</a>
            <Link href="/customer-analysis">Customer Analysis</Link>
            <a href="#packaging">Packaging Signals</a>
            <a href="#news">News by Country</a>
          </div>
        </nav>
        <div className="hero-content">
          <div>
            <p className="eyebrow">JULY 2026 · MONTHLY REPORT</p>
            <h1>Southeast Asia<br />Medical Device Monthly Report</h1>
            <p className="hero-copy">
              面向医疗包装业务的东南亚医疗器械月度情报，覆盖产品获批、注册临床、
              商业化、产能、出口、融资合作及包装供应链信号。
            </p>
          </div>
          <div className="issue-card">
            <span className="issue-label">CURRENT EDITION</span>
            <strong>July 09–31, 2026</strong>
            <span>DeepSeek analyzed · Source-linked</span>
            <div className="edition-rule" />
            <span>253 candidates · 107 selected</span>
          </div>
        </div>
      </header>

      <section className="content" id="overview">
        <div className="section-heading">
          <div>
            <p className="kicker">MONTHLY REPORT</p>
            <h2>Monthly Report</h2>
          </div>
          <p>选择一个月份，打开完整的国家、主题与包装机会分析。</p>
        </div>
        <article className="editorial-note" id="july-2026">
          <p className="kicker">JULY 2026</p>
          <h2>东南亚医疗器械<br />月度报告</h2>
          <p>
            253篇候选新闻已完成 DeepSeek 单篇分析，107篇进入本期月报。
            打开本期报告，查看医疗器械、耗材、注册、商业化及包装机会的完整筛选结果。
          </p>
          <div className="metrics">
            <div className="metric"><span>01</span><strong>253</strong><p>候选新闻</p></div>
            <div className="metric accent"><span>02</span><strong>{articles.length || 107}</strong><p>纳入月报</p></div>
            <div className="metric"><span>03</span><strong>{highPriority || 14}</strong><p>高优先级事件</p></div>
            <div className="metric"><span>04</span><strong>{packagingCount || 8}</strong><p>强包装信号</p></div>
          </div>
          <div className="note-line">
            <strong>Open July report</strong>
            <a href="#packaging">查看包装机会</a>
            <a href="#news">查看全部新闻</a>
          </div>
        </article>
      </section>

      <section className="packaging-band" id="packaging">
        <div className="content">
          <div className="section-heading light">
            <div>
              <p className="kicker">PRIORITY SIGNALS</p>
              <h2>医疗器械包装机会</h2>
            </div>
            <p>按包装相关性与行业重要性排序</p>
          </div>
          <div className="signal-grid">
            {topSignals.map((item, index) => (
              <a className="signal-card" href={item.url} target="_blank" rel="noreferrer" key={item.article_id}>
                <span className="signal-number">{String(index + 1).padStart(2, "0")}</span>
                <div className="score-row">
                  <span>PACKAGING {item.packaging_relevance_score}/5</span>
                  <span>RELEVANCE {item.relevance_score}/20</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.packaging_relevance_reason || item.one_sentence_takeaway}</p>
                <div className="tag-row">
                  {[...item.packaging_materials, ...item.packaging_forms, ...item.sterilization_methods]
                    .slice(0, 3)
                    .map((tag) => <span key={tag}>{tag}</span>)}
                </div>
                <small>{item.source_name} · {item.published_date}</small>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="content news-section" id="news">
        <div className="section-heading">
          <div>
            <p className="kicker">SOURCE-LINKED INTELLIGENCE</p>
            <h2>News by Country</h2>
          </div>
          <p>{filtered.length} articles shown</p>
        </div>
        <div className="filters">
          <label>
            <span>Market</span>
            <select value={country} onChange={(event) => setCountry(event.target.value)}>
              {countries.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label>
            <span>Category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label className="search">
            <span>Search</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Company, device, keyword…" />
          </label>
        </div>
        <div className="article-list">
          {filtered.map((item) => (
            <article className="news-card" key={item.article_id}>
              <div className="news-date">
                <strong>{item.published_date.slice(8, 10)}</strong>
                <span>JUL</span>
              </div>
              <div className="news-body">
                <div className="news-meta">
                  <span>{articleCountry(item).map((name) => countryLabel[name] || name).join(" / ")}</span>
                  <span>{categoryLabel[item.primary_category] || categoryLabel.other}</span>
                  <span>R {item.relevance_score}/20</span>
                  {item.packaging_relevance_score > 0 && <span className="pack-tag">P {item.packaging_relevance_score}/5</span>}
                </div>
                <h3>{item.title}</h3>
                <p>{item.one_sentence_takeaway || item.summary_cn}</p>
                <div className="news-footer">
                  <span>{item.organization || item.source_name}</span>
                  <a href={item.url} target="_blank" rel="noreferrer">View official source ↗</a>
                </div>
              </div>
            </article>
          ))}
          {!filtered.length && <div className="empty">No material updates identified for this selection.</div>}
        </div>
      </section>

      <footer>
        <div><strong>SEA MedTech Intelligence</strong><br />Website-source monitoring · July 2026</div>
        <p>AI-assisted analysis. Verify commercial decisions against the linked official source.</p>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
