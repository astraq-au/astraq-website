import { useState } from "react";
import { ChevronDown, ChevronRight, Search, X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "./ui/dialog";
import { companyCopy, type SupplierLocale } from "../i18n/supplierCompany";
import { categoryLeaves, searchCategories, type Catalogue } from "../lib/supplierCategories";

type PickerProps = {
  locale: SupplierLocale;
  groups: Catalogue;
  value: string[];
  onChange: (ids: string[]) => void;
  disabled: boolean;
  invalid: boolean;
};

export default function SupplierCategoryPicker({ locale, groups, value, onChange, disabled, invalid }: PickerProps) {
  const copy = companyCopy[locale];
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState(value);
  const [groupId, setGroupId] = useState("");
  const [branchId, setBranchId] = useState("");
  const group = groups.find(item => item.id === groupId) ?? groups[0];
  const branch = group.branches.find(item => item.id === branchId) ?? group.branches[0];
  const lookup = new Map(categoryLeaves(groups).map(item => [item.id, item]));
  const searching = Boolean(query.trim());
  const items = searching ? searchCategories(groups, query) : branch.items;
  const isParts = groups.some(item => item.model);
  const groupLabel = (item: Catalogue[number]) => item.model ? copy.models[item.model] : copy.shared;

  function selectGroup(id: string) {
    setGroupId(id);
    setBranchId("");
  }

  function changeOpen(next: boolean) {
    if (next) {
      const [firstGroup, firstBranch] = value[0]?.split("/") ?? [];
      setGroupId(firstGroup ?? "");
      setBranchId(firstBranch ?? "");
      setDraft(value);
      setQuery("");
    }
    setOpen(next);
  }

  function chips(ids: string[], update: (ids: string[]) => void) {
    return (
      <ul className="category-chips">
        {ids.map(id => {
          const item = lookup.get(id);
          if (!item) return null;
          return (
            <li key={id}>
              <button type="button" title={item.path[locale]}
                aria-label={copy.remove + " " + item.path[locale]}
                onClick={() => update(ids.filter(other => other !== id))}>
                {item[locale]}<X size={15} aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    );
  }

  function count(prefix: string) {
    const total = draft.filter(id => id.startsWith(prefix + "/")).length;
    return total > 0 && <span className="category-count">{total}</span>;
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger type="button" id="supplier-categories" aria-invalid={invalid}
        aria-describedby={invalid ? "error-categories" : undefined}
        className="company-control category-trigger" disabled={disabled}>
        {disabled ? copy.modelFirst : value.length ? copy.selected + " (" + value.length + ")" : copy.choose}
        <ChevronDown size={17} aria-hidden="true" />
      </DialogTrigger>
      {value.length > 0 && chips(value, onChange)}
      <DialogContent className="supplier-dialog category-dialog" showCloseButton={false}>
        <header>
          <DialogTitle>{copy.choose}</DialogTitle>
          <DialogDescription>{copy.chooseHint}</DialogDescription>
          <DialogClose aria-label={copy.close} className="supplier-close"><X size={20} /></DialogClose>
        </header>
        <div className="category-search">
          <Search size={18} aria-hidden="true" />
          <input aria-label={copy.search} placeholder={copy.search} value={query}
            onChange={event => setQuery(event.target.value)} />
          {query && <button type="button" aria-label={copy.clearSearch} onClick={() => setQuery("")}><X size={18} /></button>}
        </div>
        <div className={searching ? "category-columns is-search" : "category-columns"}>
          {!searching && (
            <>
              <div className="category-level">
                <h3>{copy.levels[0]}</h3>
                <div>
                  {groups.map((item, index) => (
                    <div key={item.id}>
                      {isParts && (index === 0 || item.model !== groups[index - 1].model) &&
                        <h4>{groupLabel(item)}</h4>}
                      <button type="button" aria-pressed={item === group} onClick={() => selectGroup(item.id)}>
                        <span>{item[locale]}</span>{count(item.id)}<ChevronRight size={16} aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
                <select aria-label={copy.levels[0]} value={group.id} onChange={e => selectGroup(e.target.value)}>
                  {groups.map(item => (
                    <option key={item.id} value={item.id}>{isParts && groupLabel(item) + " · "}{item[locale]}</option>
                  ))}
                </select>
              </div>
              <div className="category-level">
                <h3>{copy.levels[1]}</h3>
                <div key={group.id}>
                  {group.branches.map(item => (
                    <button key={item.id} type="button" aria-pressed={item === branch} onClick={() => setBranchId(item.id)}>
                      <span>{item[locale]}</span>{count(group.id + "/" + item.id)}<ChevronRight size={16} aria-hidden="true" />
                    </button>
                  ))}
                </div>
                <select aria-label={copy.levels[1]} value={branch.id} onChange={e => setBranchId(e.target.value)}>
                  {group.branches.map(item => <option key={item.id} value={item.id}>{item[locale]}</option>)}
                </select>
              </div>
            </>
          )}
          <div className="category-level category-leaves">
            <h3>{copy.levels[2]} ({items.length})</h3>
            <div key={searching ? query : group.id + "/" + branch.id}>
              {!items.length && <p>{copy.noResults}</p>}
              {items.map(item => (
                <label key={item.id}>
                  <input type="checkbox" checked={draft.includes(item.id)}
                    onChange={event => setDraft(event.target.checked ? [...draft, item.id] : draft.filter(id => id !== item.id))} />
                  <span>{item[locale]}{searching && <small>{item.path[locale].split(" › ").slice(0, 2).join(" › ")}</small>}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
        {open && draft.length > 0 && chips(draft, setDraft)}
        <footer>
          <span aria-live="polite">{copy.selected} ({draft.length})</span>
          <button type="button" disabled={!draft.length} onClick={() => setDraft([])}>{copy.clear}</button>
          <DialogClose>{copy.cancel}</DialogClose>
          <button type="button" className="supplier-button" onClick={() => { onChange(draft); setOpen(false); }}>
            {copy.confirm}
          </button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
