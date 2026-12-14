import { jsx } from '@app/html-jsx'
import { Styles } from './styles'
import AppsPage from './components/AppsPage.vue'
import { appOpenRoute } from './app-open'
import { miniAppsUpsertRoute } from './api/mini-apps/upsert'
import { listEnabledMiniApps } from './server/mini-apps'
import { resolveMembership } from './server/page-helpers'
import { ownerGateRedirect } from './server/security'
import { toAuthorCard } from './server/social'

export const appsPageRoute = app.get('/', async ctx => {
  const membership = await resolveMembership(ctx)
  if (!membership) return ctx.resp.redirect('/')
  const gate = await ownerGateRedirect(ctx)
  if (gate) return gate

  const apps = await listEnabledMiniApps(ctx)
  const data = {
    viewer: toAuthorCard(membership.profile),
    viewerRole: membership.role,
    apps: apps.map(item => ({
      ...item,
      openHref: appOpenRoute.query({ id: item.id }).url(),
    })),
    upsertUrl: miniAppsUpsertRoute.url(),
  }

  return (
    <html lang="ru">
      <head>
        <title>A5NET — приложения</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Styles />
      </head>
      <body class="bg-ink">
        <AppsPage ssr data={data} />
      </body>
    </html>
  )
})
