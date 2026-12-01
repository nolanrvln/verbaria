// Secours : lit la base brute sans Dexie ni migration, pour sauver les données
// quand l'ouverture normale échoue.

function promised<T>(request: IDBRequest<T> | IDBOpenDBRequest): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result as T)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB'))
  })
}

export async function readRawDatabase(name: string): Promise<Record<string, unknown[]>> {
  const idb = await promised<IDBDatabase>(indexedDB.open(name))
  try {
    const names = Array.from(idb.objectStoreNames)
    const out: Record<string, unknown[]> = {}
    if (names.length === 0) return out
    const tx = idb.transaction(names, 'readonly')
    // Toutes les lectures partent avant le premier await : la transaction reste active.
    const reads = names.map((store) => promised(tx.objectStore(store).getAll()))
    const results = await Promise.all(reads)
    names.forEach((store, i) => (out[store] = results[i] ?? []))
    return out
  } finally {
    idb.close()
  }
}
