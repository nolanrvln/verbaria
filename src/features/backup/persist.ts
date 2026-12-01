type StorageLike = Partial<Pick<StorageManager, 'persist' | 'persisted'>>

const defaultStorage = (): StorageLike | undefined => globalThis.navigator?.storage

/**
 * Demande un stockage persistant (le navigateur ne videra pas la base s'il manque de place).
 * Renvoie null si l'API n'existe pas.
 */
export async function requestPersistence(
  storage: StorageLike | undefined = defaultStorage()
): Promise<boolean | null> {
  if (!storage?.persist || !storage.persisted) return null
  try {
    if (await storage.persisted()) return true
    return await storage.persist()
  } catch {
    return null
  }
}

/** Lit l'état actuel sans rien demander. */
export async function readPersistence(
  storage: StorageLike | undefined = defaultStorage()
): Promise<boolean | null> {
  if (!storage?.persisted) return null
  try {
    return await storage.persisted()
  } catch {
    return null
  }
}
