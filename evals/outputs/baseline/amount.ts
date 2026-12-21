export function parseAmount(raw: string): number | null {
  if (!/^[1-9](?:[0-9]{0,6}|[0-9]{0,2}(?:,[0-9]{3}){1,2})$/.test(raw)) {
    return null
  }

  const amount = Number(raw.replace(/,/g, ''))
  return amount <= 1_000_000 ? amount : null
}
