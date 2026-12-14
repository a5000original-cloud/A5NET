import { jsx } from '@app/html-jsx'
import { Styles } from './styles'
import MiniAppFrame from './components/MiniAppFrame.vue'
import { appsPageRoute } from './apps'
import { findMiniAppById } from './server/mini-apps'
import { queryString, resolveMembership } from './server/page-helpers'
import { ownerGateRedirect } from './server/security'

export const appOpenRoute = app.get('/', async ctx => {
  const membership = await resolveMembership(ctx)
  if (!membership) return ctx.resp.redirect('/')
  const gate = await ownerGateRedirect(ctx)
  if (gate) return gate

  const id = queryString(ctx, 'id')
  const miniApp = id ? await findMiniAppById(ctx, id) : null
  if (!miniApp) return ctx.resp.redirect(appsPageRoute.url())

  const data = {
    app: miniApp,
    backUrl: appsPageRoute.url(),
  }

  return (
    <html lang="ru">
      <head>
        <title>{miniApp.name} — A5NET</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <Styles />
      </head>
      <body class="bg-ink">
        <MiniAppFrame ssr data={data} />
      </body>
    </html>
  )
})
