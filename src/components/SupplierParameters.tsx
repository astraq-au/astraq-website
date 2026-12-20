import { Plus, Trash2 } from "lucide-react";
import { useId } from "react";
import type { SupplierLocale } from "../i18n/supplierCompany";
import { surveyCopy } from "../i18n/supplierSurvey";
import { emptyParameter, parameterLimits, surveyLimits, type Product } from "../lib/supplierSurvey";

type Rows = Product["parameters"];
type Props = {
  rows: Rows;
  locale: SupplierLocale;
  readOnly: boolean;
  busy: boolean;
  checked: boolean;
  onChange: (rows: Rows) => void;
};

const columns = Object.keys(parameterLimits) as (keyof typeof parameterLimits)[];
const required = (key: keyof typeof parameterLimits) => key === "name" || key === "value";

export default function SupplierParameters({ rows, locale, readOnly, busy, checked, onChange }: Props) {
  const prefix = useId();
  const copy = surveyCopy[locale];
  const labels = copy.products;
  const removable = !readOnly && rows.length > 1;
  const missing = checked && !rows.length;
  return <section className="product-parameters" aria-labelledby={prefix}>
    <div className="survey-row">
      <h4 id={prefix}>{labels.table}</h4>
      {!readOnly && <button type="button" className="survey-link" disabled={busy || rows.length >= surveyLimits.parameters}
        onClick={() => onChange([...rows, { ...emptyParameter }])} aria-invalid={missing}>
        <Plus size={16} aria-hidden="true" />{labels.addRow} ({rows.length}/{surveyLimits.parameters})
      </button>}
    </div>
    {missing && <small className="survey-error">{copy.errors.parameters}</small>}
    {!rows.length && readOnly && <p>{labels.noParameters}</p>}
    {!!rows.length && <table aria-labelledby={prefix}>
      <thead><tr>
        {columns.map(key => <th key={key} scope="col">
          {labels.columns[key]}{!readOnly && required(key) && <span className="survey-star"> *</span>}
        </th>)}
        {removable && <th scope="col" className="parameter-remove"><span className="sr-only">{copy.remove}</span></th>}
      </tr></thead>
      <tbody>{rows.map((row, i) => <tr key={i}>
        {columns.map(key => {
          const invalid = checked && required(key) && !row[key].trim();
          const errorId = prefix + "-" + i + "-" + key;
          return <td key={key}>
            <div className="survey-field">
              <span className="parameter-label" aria-hidden="true">{labels.columns[key]}
                {!readOnly && required(key) && <span className="survey-star"> *</span>}
              </span>
              {readOnly ? <span className="survey-value">{row[key] || "—"}</span> :
                <input value={row[key]} maxLength={parameterLimits[key]} required={required(key)} disabled={busy}
                  placeholder={i === 0 ? labels.examples[key] : undefined}
                  aria-label={[labels.row, i + 1, labels.columns[key]].join(" ")}
                  aria-invalid={invalid} aria-describedby={invalid ? errorId : undefined}
                  onChange={event => onChange(rows.map((item, j) => i === j ? { ...item, [key]: event.target.value } : item))} />}
              {invalid && <small className="survey-error" id={errorId}>{copy.errors.required}</small>}
            </div>
          </td>;
        })}
        {removable && <td className="parameter-remove">
          <button type="button" className="survey-link" aria-label={[copy.remove, labels.row, i + 1].join(" ")}
            disabled={busy} onClick={() => onChange(rows.filter((_, j) => i !== j))}>
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </td>}
      </tr>)}</tbody>
    </table>}
  </section>;
}
