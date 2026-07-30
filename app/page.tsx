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

const categoryOrder = [
  "制造与产能",
  "出口与海外认证",
  "融资并购与合作",
  "渠道与供应链",
  "产品与商业化",
  "市场与政策",
  "其他",
];

function normalizedCategory(article: Article) {
  if (categoryOrder.includes(article.primary_category)) return article.primary_category;
  if (article.primary_category === "采购与中标") return "渠道与供应链";
  if (article.primary_category === "包装相关") {
    return /\bISO\b|standard|regulation|policy/i.test(article.title)
      ? "市场与政策"
      : "产品与商业化";
  }
  return "其他";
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

  const countryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of articles) {
      for (const name of articleCountry(item)) counts[name] = (counts[name] || 0) + 1;
    }
    return counts;
  }, [articles]);

  const packagingCount = articles.filter((item) => item.packaging_relevance_score >= 3).length;
  const highPriority = articles.filter((item) => item.relevance_score >= 16).length;

  return (
    <main>
      <header className="hero" id="top">
        <nav className="topbar">
          <div className="brand"><span className="brand-mark">SEA</span> MedTech Intelligence</div>
          <div className="nav-links">
            <a href="#overview">Overview</a>
            <Link href="/customer-analysis">Customer Analysis</Link>
            <a href="#customer-intelligence">Customer Intelligence</a>
            <a href="#packaging">Packaging Signals</a>
            <a href="#news">News by Country</a>
          </div>
        </nav>
        <div className="hero-content">
          <div>
            <p className="eyebrow">JULY 2026 · CUSTOMER & COMPETITOR INTELLIGENCE</p>
            <h1>Southeast Asia<br />Medical Device Monthly Report</h1>
            <p className="hero-copy">
              面向医疗包装业务的客户与竞争情报。重点追踪TOP 20客户及其核心竞品的
              产品商业化、制造产能、并购合作、渠道供应链与包装需求信号。
            </p>
          </div>
          <div className="issue-card">
            <span className="issue-label">CURRENT EDITION</span>
            <strong>July 01–27, 2026</strong>
            <span>DeepSeek analyzed · Source-linked</span>
            <div className="edition-rule" />
            <span>25 focused articles · 14 selected</span>
          </div>
        </div>
      </header>

      <section className="content" id="overview">
        <div className="section-heading">
          <div>
            <p className="kicker">REPORT AT A GLANCE</p>
            <h2>本月情报概览</h2>
          </div>
          <p>所有数字均来自成功抓取并通过结构校验的文章。</p>
        </div>
        <div className="metrics">
          <div className="metric"><span>01</span><strong>501</strong><p>七月原始文章</p></div>
          <div className="metric"><span>02</span><strong>449</strong><p>DeepSeek分析完成</p></div>
          <div className="metric accent"><span>03</span><strong>{articles.length || 63}</strong><p>纳入月报</p></div>
          <div className="metric"><span>04</span><strong>{highPriority || 24}</strong><p>高优先级事件</p></div>
          <div className="metric"><span>05</span><strong>{packagingCount || 12}</strong><p>强包装信号</p></div>
        </div>

        <div className="insight-grid">
          <article className="editorial-note">
            <p className="kicker">EXECUTIVE VIEW</p>
            <h2>采购信息量显著增加，<br />但机会价值需要分层判断。</h2>
            <p>
              本期数据以菲律宾政府医疗采购为主。模型严格区分招标邀请与正式中标，
              普通设备采购不会因官方来源自动进入高优先级。包装侧重点关注无菌耗材、
              灭菌兼容性、无菌屏障与 ISO 11607 等可验证信号。
            </p>
            <div className="note-line">
              <strong>Coverage note</strong>
              <span>未抓取成功不等于该市场没有事件；越南采购平台等来源仍存在访问限制。</span>
            </div>
          </article>
          <div className="market-list">
            <p className="kicker">COUNTRY COVERAGE</p>
            {countries.slice(1).map((name) => (
              <button key={name} onClick={() => { setCountry(name); document.getElementById("news")?.scrollIntoView(); }}>
                <span>{countryLabel[name] || name}</span>
                <b>{countryCounts[name] || 0}</b>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="customer-band" id="customer-intelligence">
        <div className="content">
          <div className="section-heading">
            <div>
              <p className="kicker">CUSTOMER & COMPETITOR BRIEFING</p>
              <h2>客户动态成为本期主线</h2>
            </div>
            <p>DeepSeek逐篇分析 · 25篇输入 · 19篇建议纳入</p>
          </div>

          <div className="customer-metrics">
            <div><strong>25</strong><span>聚焦文章完成分析</span></div>
            <div><strong>19</strong><span>建议纳入月报</span></div>
            <div><strong>11</strong><span>直接客户动态</span></div>
            <div><strong>8</strong><span>明确竞争动态</span></div>
          </div>

          <div className="briefing-grid">
            <article className="briefing-lead">
              <p className="kicker">EXECUTIVE SUMMARY</p>
              <h3>新品、FDA审批和产品安全事件最集中。</h3>
              <p>
                本期客户信号主要来自BD、J&J MedTech、Smith+Nephew、ResMed、
                Terumo和Nipro。放宽地域硬门槛后，19篇入选文章中，产品与商业化占11篇；
                制造与产能及融资并购与合作各3篇，渠道供应链2篇。东南亚相关性继续用于优先排序。
              </p>
              <div className="theme-bars" aria-label="入选文章主题分布">
                <div><span>产品与商业化</span><i style={{ width: "58%" }} /><b>11</b></div>
                <div><span>融资并购与合作</span><i style={{ width: "16%" }} /><b>3</b></div>
                <div><span>制造与产能</span><i style={{ width: "16%" }} /><b>3</b></div>
                <div><span>渠道与供应链</span><i style={{ width: "11%" }} /><b>2</b></div>
              </div>
            </article>

            <div className="briefing-column">
              <article className="brief-card customer-card">
                <span>DIRECT CUSTOMERS</span>
                <h3>客户重点动作</h3>
                <ul>
                  <li><b>BD</b> 韩国推出一次性数字膀胱镜；新加坡召回ChloraPrep。</li>
                  <li><b>J&J MedTech</b> OTTAVA与THERMOCOOL平台取得FDA授权。</li>
                  <li><b>Smith+Nephew</b> 发布LYNX产品并推进ASC商业战略。</li>
                  <li><b>ResMed</b> 出售MatrixCare，Astral呼吸机出现供应压力。</li>
                  <li><b>Terumo / Nipro</b> 分别出现召回与日本独家经销合作。</li>
                </ul>
              </article>
              <article className="brief-card competitor-card">
                <span>COMPETITIVE WATCH</span>
                <h3>竞争压力</h3>
                <ul>
                  <li><b>Poly Medicure</b> 新建工厂、推出50多项新品并瞄准东南亚。</li>
                  <li><b>ICU Medical</b> 投资5亿美元扩充北美IV溶液产能。</li>
                  <li><b>Olympus</b> 获得ROBOPERA手术机器人的全球独家分销权。</li>
                  <li><b>Medline</b> 扩建加州分销网络，同时面临FDA制造警告。</li>
                  <li><b>Alcon × RxSight</b> 强化高端IOL组合，对Aurolab形成压力。</li>
                  <li><b>Medtronic / Boston Scientific</b> 召回事件带来客户替代机会。</li>
                </ul>
              </article>
            </div>
          </div>

          <aside className="packaging-callout">
            <div><span>HIGHEST PACKAGING SIGNAL</span><strong>BD ChloraPrep召回</strong></div>
            <p>潜在包装破损直接影响无菌性，是本期最明确的无菌屏障质量案例。</p>
            <a href="#news">查看入选文章 ↓</a>
          </aside>
        </div>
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
                  <span>{item.primary_category}</span>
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
