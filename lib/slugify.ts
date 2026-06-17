/**
 * Convert a product name into a camelCase product key.
 *
 * Examples:
 *   "Wanza Dining Table" -> "wanzaDiningTable"
 *   "Lalibela Lounge Chair" -> "lalibelaLoungeChair"
 *   "Tana Nightstand" -> "tanaNightstand"
 *
 * Rules: split on whitespace/non-alphanumerics, lowercase the first word,
 * capitalize the first letter of each subsequent word, then join.
 * Falls back to "product" when no usable characters exist.
 */
export function toProductKey(name: string): string {
  const words = name
    .trim()
    .toLowerCase()
    .split(/[^a-z0-9]+/i)
    .filter(Boolean)

  if (words.length === 0) return "product"

  const head = words[0]
  const tail = words
    .slice(1)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("")

  return `${head}${tail}`
}
