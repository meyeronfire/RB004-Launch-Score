export function seoDescription(description: string, context: string) {
  let value = description.trim();
  if (value.length < 120) {
    const contextual = `${value} ${context.trim()}`;
    if (contextual.length >= 120 && contextual.length <= 155) return contextual;
    value += value.length >= 100 ? " Read the free guide." : " Use it in your public launch review.";
    if (value.length < 120) value += " Start with a free public scan.";
  }
  if (value.length <= 155) return value;
  const truncated = value.slice(0, 152);
  return truncated.slice(0, truncated.lastIndexOf(" ")).replace(/[.,;:]$/, "") + ".";
}
