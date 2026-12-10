import Dexie, { type Table } from 'dexie'
import { SCHEMA_STEPS, SCHEMA_VERSION } from './migrations'
import type {
  CardRow,
  FamiliarRow,
  GrantRow,
  MetaRow,
  ProfileRow,
  ReviewRow,
  SessionRow,
  SettingsRow
} from './types'

export const DB_NAME = 'verbaria'

export class VerbariaDb extends Dexie {
  meta!: Table<MetaRow, string>
  settings!: Table<SettingsRow, string>
  profiles!: Table<ProfileRow, string>
  cards!: Table<CardRow, [string, number]>
  reviews!: Table<ReviewRow, number>
  familiars!: Table<FamiliarRow, string>
  sessions!: Table<SessionRow, number>
  grants!: Table<GrantRow, string>

  constructor(name = DB_NAME, upTo = SCHEMA_VERSION) {
    super(name)
    for (const step of SCHEMA_STEPS) {
      if (step.version > upTo) break
      const version = this.version(step.version).stores(step.stores)
      if (step.upgrade) version.upgrade(step.upgrade)
    }
  }
}

/** Base de l'appli. Elle s'ouvre et migre au démarrage (src/app/boot.ts). */
export const db = new VerbariaDb()
