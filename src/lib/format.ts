const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** Format an integer INR rupee amount using Indian grouping (e.g. ₹2,50,000). */
export function formatInr(amountInr: number): string {
  return inrFormatter.format(amountInr);
}

/** Format an integer paise amount into INR rupees. */
export function formatPaiseAsInr(amountPaise: number): string {
  return formatInr(Math.round(amountPaise / 100));
}
