const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function toFaDigits(value) {
  return String(value)
    .replace(/[0-9]/g, (digit) => FA_DIGITS[Number(digit)])
    .replace(/\./g, "٫")
    .replace(/%/g, "٪");
}

export function formatNumber(value, lang) {
  return lang === "fa" ? toFaDigits(value) : String(value);
}

export function formatCount(value, lang) {
  return lang === "fa" ? toFaDigits(value) : String(value).padStart(2, "0");
}

export function localizedText(value, lang) {
  return lang === "fa" && typeof value === "string" ? toFaDigits(value) : value;
}
