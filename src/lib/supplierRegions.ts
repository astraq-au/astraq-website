type Locale = "zh" | "en";
export type SupplierOption = { value: string; label: string };
export const OTHER = "other:";
export const otherLimits = { country: 80, currency: 40, certificate: 120, structure: 80 } as const;

// Keep the ISO codes unchanged and distinguish a custom label even after switching languages.
export function choiceValue(value: string) {
  return value.startsWith(OTHER) ? value.slice(OTHER.length).trim() : value;
}

export function validOther(value: string, max: number, draft = false) {
  return value.startsWith(OTHER) && value.length <= OTHER.length + max
    && !/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(value)
    && (draft || !!choiceValue(value));
}

// ISO 3166-1 alpha-2. Keep the submitted values stable when the language changes.
const countries = `
  AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ
  BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ
  CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ
  DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR
  GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY
  HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP
  KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY
  MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ
  NA NC NE NF NG NI NL NO NP NR NU NZ OM
  PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW
  SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ
  TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ
  UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW
`.trim().split(/\s+/);

const currencies = `
  AUD USD CNY EUR NZD GBP JPY HKD SGD CAD KRW INR THB MYR IDR
  VND PHP TWD AED SAR CHF ZAR BRL MXN SEK NOK DKK PLN TRY
`.trim().split(/\s+/);

function buildOptions(locale: Locale) {
  const language = locale === "zh" ? "zh-CN" : "en-AU";
  const regions = new Intl.DisplayNames(language, { type: "region" });
  const money = new Intl.DisplayNames(language, { type: "currency" });
  const order = new Intl.Collator(language);
  return {
    countries: countries
      .map(value => ({ value, label: regions.of(value) ?? value }))
      .sort((a, b) => Number(b.value === "AU") - Number(a.value === "AU") || order.compare(a.label, b.label)),
    currencies: currencies.map(value => ({ value, label: `${value} · ${money.of(value)}` })),
  };
}

const options = { zh: buildOptions("zh"), en: buildOptions("en") };

export const countriesFor = (locale: Locale): SupplierOption[] => options[locale].countries;
export const currenciesFor = (locale: Locale): SupplierOption[] => options[locale].currencies;

export function validRegionChoice(kind: "country" | "currency", value: string, draft = false) {
  const codes = kind === "country" ? countries : currencies;
  return codes.includes(value) || validOther(value, otherLimits[kind], draft);
}

export function countryLabel(value: string, locale: Locale) {
  return countriesFor(locale).find(item => item.value === value)?.label ?? choiceValue(value);
}

export function currencyLabel(value: string, locale: Locale) {
  return currenciesFor(locale).find(item => item.value === value)?.label ?? choiceValue(value);
}
