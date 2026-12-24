import { requireMember, memberErrorCode } from "../../server/access";
import Profiles from "../../tables/profiles.table";

export interface StorePurchaseResult {
  ok: boolean;
  message?: string;
  error?: string;
  coins?: number;
}

export const storePurchaseRoute = app
  .post("/")
  .body((s) => ({
    action: s.enum([
      "buy_premium_coins",
      "buy_premium_stripe",
      "buy_coins",
    ] as const),
    // profileId не принимается из клиента: покупать можно только для себя,
    // иначе любой мог начислить premium/монеты чужому аккаунту.
    plan: s.string().max(32).optional(),
  }))
  .handle(async (ctx, req) => {
    try {
      const membership = await requireMember(ctx);
      const { action, plan } = req.body;

      const profile = await Profiles.findById(ctx, membership.profile.id);
      if (!profile) {
        return { ok: false as const, error: "Профиль не найден." };
      }

      if (action === "buy_premium_coins") {
        const cost = 3000;
        if ((profile.a5coins ?? 0) < cost) {
          return { ok: false as const, error: "Недостаточно монет." };
        }
        profile.a5coins = (profile.a5coins ?? 0) - cost;
        profile.isPremium = true;
        profile.premiumUntil = new Date(Date.now() + 365 * 24 * 3600 * 1000);
        await Profiles.update(ctx, {
          id: profile.id,
          a5coins: profile.a5coins,
          isPremium: true,
          premiumUntil: profile.premiumUntil,
        });
        return { ok: true as const, message: "Premium активирован!", coins: profile.a5coins };
      }

      if (action === "buy_premium_stripe") {
        // Платёжный провайдер ещё не подключён. Не выдаём premium бесплатно —
        // это прямые убытки платформы. После интеграции Stripe/ЮKassa здесь
        // будет проверка платежа на сервере перед активацией.
        return {
          ok: false as const,
          error: "Онлайн-оплата скоро появится. Пока можно активировать Premium за A5-монеты.",
        };
      }

      if (action === "buy_coins") {
        // Покупка монет тоже требует платёжного шлюза; без него не начисляем.
        return {
          ok: false as const,
          error: "Пополнение монет будет доступно с платёжной системой. Монеты можно заработать в разделе «Награды».",
        };
      }

      return { ok: false as const, error: "Неизвестное действие." };
    } catch (error) {
      return { ok: false as const, error: memberErrorCode(error) };
    }
  });
