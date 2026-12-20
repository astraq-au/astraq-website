import { useState } from "react";
import { ArrowRight, ChevronDown, RefreshCw, Search } from "lucide-react";
import { companyCopy, type SupplierLocale } from "../i18n/supplierCompany";
import { workspaceCopy } from "../i18n/supplierWorkspace";
import { categoriesFor, categoryLeaves } from "../lib/supplierCategories";
import { countriesFor } from "../lib/supplierRegions";
import type { SupplierList, SupplierStatus, SupplierSummary } from "../lib/supplierWorkspace";

const leaves = categoryLeaves([...categoriesFor("parts", ["AT01D", "AT01E"]), ...categoriesFor("indirect", [])]);
const catalogue = new Map(leaves.map(item => [item.id, item]));

export function Status({ locale, status }: { locale: SupplierLocale; status: SupplierStatus }) {
  return <span className="sp-status" data-status={status}>{workspaceCopy[locale].status[status]}</span>;
}

export function formatTime(value: string, locale: SupplierLocale) {
  return new Date(value).toLocaleString(locale === "zh" ? "zh-CN" : "en-AU", { dateStyle: "medium", timeStyle: "short" });
}

type Props = {
  locale: SupplierLocale;
  directory: SupplierList;
  busy: boolean;
  onOpen: (id: string) => void;
  onLoad: (offset: number) => void;
};

export default function SupplierDirectory({ locale, directory, busy, onOpen, onLoad }: Props) {
  const copy = workspaceCopy[locale];
  const labels = companyCopy[locale];
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [expanded, setExpanded] = useState("");
  const countries = new Map(countriesFor(locale).map(item => [item.value, item.label]));
  const rows = directory.rows.filter(({company, status}) => {
    if (filter && filter !== status) return false;
    const categories = company.categories.map(id => catalogue.get(id)?.search).join(" ");
    return [company.company, company.email, company.registration, company.name, categories]
      .join(" ").toLowerCase().includes(query.trim().toLowerCase());
  });
  function showCompany(row: SupplierSummary) {
    const data = row.company;
    const info = {
      ...data, country: countries.get(data.country), type: labels.types[data.type],
      models: data.models.map(id => labels.models[id]).join(" / "),
      categories: data.categories.map(id => catalogue.get(id)?.path[locale]).join("\n"),
    };
    return (
      <dl className="sp-registration">
        {(Object.keys(labels.labels) as (keyof typeof info)[]).map(key => info[key] &&
          <div key={key}><dt>{labels.labels[key]}</dt><dd>{info[key]}</dd></div>)}
        <div><dt>{copy.created}</dt><dd>{formatTime(row.createdAt, locale)}</dd></div>
      </dl>
    );
  }

  return (
    <section className="sp-directory">
      <div className="sp-toolbar">
        <h2>{copy.list}</h2>
        <label><Search size={17} aria-hidden="true" /><input type="search" value={query} aria-label={copy.search}
          placeholder={copy.search} onChange={e => setQuery(e.target.value)} /></label>
        <select aria-label={copy.state} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">{copy.all}</option>
          {Object.entries(copy.status).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <button className="sp-link" onClick={() => onLoad(0)} disabled={busy}><RefreshCw size={16} />{copy.refresh}</button>
      </div>
      <div className="sp-table-head"><span>{copy.company}</span><span>{copy.range}</span><span>{copy.state}</span><span>{copy.updated}</span></div>
      {rows.map(row => {
        const company = row.company;
        const open = expanded === row.id;
        const readable = row.status !== "draft" && row.status !== "returned";
        return (
          <article key={row.id}>
            <div className="sp-table-row">
              <div><strong>{company.company}</strong><span>{company.name} · {company.email}</span></div>
              <div>{labels.types[company.type]}<span>{company.models.map(id => labels.models[id]).join(" / ")}</span></div>
              <Status locale={locale} status={row.status} />
              <time dateTime={row.updatedAt}>{formatTime(row.updatedAt, locale)}</time>
              <div className="sp-row-actions">
                <button className="sp-link" disabled={busy} aria-expanded={open}
                  onClick={() => setExpanded(open ? "" : row.id)}>{copy.show}<ChevronDown size={15} /></button>
                {readable && <button disabled={busy} className="sp-link" onClick={() => onOpen(row.id)}>{copy.view}<ArrowRight size={15} /></button>}
              </div>
            </div>
            {open && <div className="sp-expanded">{showCompany(row)}{!readable && <p>{copy.draft}</p>}</div>}
          </article>
        );
      })}
      {!rows.length && <p className="sp-empty">{busy ? copy.loading : copy.empty}</p>}
      {directory.next !== null && <button className="sp-link sp-more" disabled={busy}
        onClick={() => onLoad(directory.next!)}>{copy.more}<ChevronDown size={16} /></button>}
    </section>
  );
}
