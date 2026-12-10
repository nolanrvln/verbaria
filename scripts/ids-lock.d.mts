export interface IdsLock {
  ids: Record<string, string[]>
  /** Mots supprimés exprès : identité → raison courte. */
  retired: Record<string, string>
}

export const LOCK_FILE: string
export function readLock(): IdsLock
export function checkLock(
  lock: IdsLock,
  lang: string,
  words: readonly { id: string }[],
  previous?: IdsLock | null
): string[]
export function growLock(lock: IdsLock, lang: string, words: readonly { id: string }[]): IdsLock
