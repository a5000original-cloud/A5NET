import MiniApps from '../tables/mini-apps.table'

export type MiniAppCategory = 'tools' | 'games' | 'media' | 'info' | 'other'

const CATEGORIES: MiniAppCategory[] = ['tools', 'games', 'media', 'info', 'other']

export interface MiniAppCard {
  id: string
  slug: string
  name: string
  description: string
  url: string
  iconUrl: string
  category: MiniAppCategory
  themeColor: string
  sortOrder: number
}

// Принимаем только https-адреса: не даём открывать javascript:, data: и http.
export function normalizeHttpsUrl(raw: string): string | null {
  const value = raw.trim()
  if (!value) return null
  try {
    const parsed = new URL(value)
    if (parsed.protocol !== 'https:') return null
    return parsed.toString()
  } catch {
    return null
  }
}

export function normalizeCategory(raw: string): MiniAppCategory {
  return (CATEGORIES as string[]).includes(raw) ? (raw as MiniAppCategory) : 'other'
}

export function normalizeThemeColor(raw: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(raw.trim()) ? raw.trim() : '#070806'
}

export function normalizeSlug(raw: string): string | null {
  const value = raw.trim().toLowerCase()
  return /^[a-z0-9][a-z0-9-]{1,47}$/.test(value) ? value : null
}

function toCard(row: typeof MiniApps.T): MiniAppCard {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    url: row.url,
    iconUrl: row.iconUrl,
    category: normalizeCategory(row.category),
    themeColor: normalizeThemeColor(row.themeColor),
    sortOrder: row.sortOrder ?? 0,
  }
}

export async function listEnabledMiniApps(ctx: app.Ctx): Promise<MiniAppCard[]> {
  const rows = await MiniApps.findAll(ctx, { where: { enabled: true }, limit: 200 })
  const seen = new Set<string>()
  const cards: MiniAppCard[] = []
  // Защита от исторических дубликатов: в каталоге показываем один slug один раз.
  for (const row of rows) {
    if (seen.has(row.slug)) continue
    seen.add(row.slug)
    cards.push(toCard(row))
  }
  return cards.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
}

export async function findMiniAppById(ctx: app.Ctx, id: string): Promise<MiniAppCard | null> {
  const row = await MiniApps.findById(ctx, id)
  if (!row || !row.enabled) return null
  return toCard(row)
}
