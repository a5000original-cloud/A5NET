import { memberErrorCode, requireMember } from '../../server/access'
import { listEnabledMiniApps } from '../../server/mini-apps'

export const miniAppsListRoute = app.get('/')
  .handle(async ctx => {
    try {
      await requireMember(ctx)
      const apps = await listEnabledMiniApps(ctx)
      return { ok: true as const, apps }
    } catch (error) {
      return { ok: false as const, error: memberErrorCode(error) }
    }
  })
