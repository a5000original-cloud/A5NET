import { requireSameOrigin } from '../../server/http-guard'
import { memberErrorCode, requireOwner } from '../../server/access'
import {
  normalizeCategory,
  normalizeHttpsUrl,
  normalizeSlug,
  normalizeThemeColor,
} from '../../server/mini-apps'
import MiniApps from '../../tables/mini-apps.table'

export const miniAppsUpsertRoute = app.post('/')
  .body(s => ({
    slug: s.string().max(48),
    name: s.string().max(60),
    description: s.string().max(160).optional(),
    url: s.string().max(500),
    iconUrl: s.string().max(500).optional(),
    category: s.string().max(20).optional(),
    themeColor: s.string().max(9).optional(),
    enabled: s.boolean().optional(),
    sortOrder: s.number().int().min(0).max(9999).optional(),
  }))
  .handle(async (ctx, req) => {
    try {
      const guard = requireSameOrigin(ctx)
      if (guard) return { ok: false as const, error: guard }
      await requireOwner(ctx)

      const slug = normalizeSlug(req.body.slug)
      if (!slug) return { ok: false as const, error: 'Идентификатор: 2–48 латинских букв, цифр и дефисов.' }

      const url = normalizeHttpsUrl(req.body.url)
      if (!url) return { ok: false as const, error: 'Адрес должен начинаться с https://' }

      const iconUrl = req.body.iconUrl ? normalizeHttpsUrl(req.body.iconUrl) : ''
      if (iconUrl === null) return { ok: false as const, error: 'Иконка должна быть по https://' }

      const fields = {
        slug,
        name: req.body.name.trim(),
        description: req.body.description?.trim() ?? '',
        url,
        iconUrl: iconUrl ?? '',
        category: normalizeCategory(req.body.category ?? 'other'),
        themeColor: normalizeThemeColor(req.body.themeColor ?? ''),
        enabled: req.body.enabled ?? true,
        sortOrder: req.body.sortOrder ?? 0,
      }

      // Ищем по префиксу и сверяем точно: findAll({ where: { slug } }) мог
      // матчить похожие slug'и и плодить дубликаты в каталоге.
      const candidates = await MiniApps.findAll(ctx, { where: { slug }, limit: 50 })
      const existing = candidates.find(row => row.slug === slug)
      if (existing) {
        await MiniApps.update(ctx, { id: existing.id, ...fields })
        return { ok: true as const, id: existing.id, created: false }
      }
      const created = await MiniApps.create(ctx, fields)
      return { ok: true as const, id: created.id, created: true }
    } catch (error) {
      return { ok: false as const, error: memberErrorCode(error) }
    }
  })
