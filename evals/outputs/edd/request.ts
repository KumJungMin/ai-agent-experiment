const pending = new Map<string, Promise<number>>()

export function request(key: string, load: () => Promise<number>): Promise<number> {
  const existing = pending.get(key)
  if (existing) return existing

  const promise = Promise.resolve()
    .then(() => load())
    .finally(() => {
      pending.delete(key)
    })

  pending.set(key, promise)
  return promise
}
