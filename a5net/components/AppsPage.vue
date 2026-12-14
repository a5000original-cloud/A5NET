<template>
  <div class="min-h-screen pb-[120px] md:pb-16">
    <SiteHeader :viewer="data.viewer" :role="data.viewerRole" active="apps" />

    <main class="a5-shell pt-8">
      <section class="mb-8">
        <h1 class="text-3xl sm:text-4xl font-bold text-bone">Приложения</h1>
        <p class="mt-2 text-sm text-moss max-w-2xl">
          Сайты, которые открываются прямо в A5NET на весь экран.
        </p>
      </section>

      <p v-if="data.apps.length === 0" class="text-moss text-sm">
        Пока нет ни одного приложения.
      </p>

      <div class="grid gap-4 grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        <a
          v-for="item in data.apps"
          :key="item.id"
          :href="item.openHref"
          class="group flex flex-col rounded-3xl border border-line/30 bg-panel p-5 transition-all hover:border-lime/50 active:scale-[0.98] touch-manipulation"
        >
          <div
            class="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-line/40 bg-ink text-2xl"
            :style="{ borderColor: item.themeColor }"
          >
            <img v-if="item.iconUrl" :src="item.iconUrl" alt="" class="h-full w-full object-cover" />
            <span v-else>◆</span>
          </div>
          <div class="mt-4 text-base font-semibold text-bone">{{ item.name }}</div>
          <div class="mt-1 text-xs text-moss line-clamp-2">{{ item.description }}</div>
          <div class="mt-4 text-xs font-medium text-lime">Открыть →</div>
        </a>
      </div>

      <section
        v-if="data.viewerRole === 'owner'"
        class="mt-12 rounded-3xl border border-line/30 bg-panel p-6"
      >
        <h2 class="text-xl font-bold text-bone mb-4">Добавить приложение</h2>
        <form class="grid gap-3 md:grid-cols-2" @submit.prevent="submitApp">
          <input v-model="form.slug" required placeholder="slug (латиница, например tasks)" class="a5-input" />
          <input v-model="form.name" required placeholder="Название" class="a5-input" />
          <input v-model="form.url" required placeholder="https://адрес-сайта" class="a5-input md:col-span-2" />
          <input v-model="form.iconUrl" placeholder="https://адрес-иконки.png" class="a5-input" />
          <input v-model="form.description" placeholder="Короткое описание" class="a5-input" />
          <select v-model="form.category" class="a5-input">
            <option value="tools">Инструменты</option>
            <option value="games">Игры</option>
            <option value="media">Медиа</option>
            <option value="info">Информация</option>
            <option value="other">Другое</option>
          </select>
          <button
            type="submit"
            :disabled="saving"
            class="rounded-xl bg-lime px-6 py-3 text-sm font-semibold text-ink disabled:opacity-50"
          >
            {{ saving ? 'Сохраняю…' : 'Сохранить' }}
          </button>
          <p v-if="message" class="md:col-span-2 text-sm text-moss">{{ message }}</p>
        </form>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import SiteHeader from "./SiteHeader.vue";

const props = defineProps<{
  data: {
    viewer: any;
    viewerRole: "owner" | "admin" | "member";
    apps: Array<{ id: string; name: string; description: string; iconUrl: string; themeColor: string; openHref: string }>;
    upsertUrl: string;
  };
}>();

const form = reactive({ slug: "", name: "", url: "", iconUrl: "", description: "", category: "tools" });
const saving = ref(false);
const message = ref("");

async function submitApp() {
  saving.value = true;
  message.value = "";
  try {
    const res = await fetch(props.data.upsertUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    message.value = json.ok ? "Сохранено. Обновите страницу, чтобы увидеть карточку." : `Ошибка: ${json.error}`;
  } catch {
    message.value = "Не удалось сохранить. Проверьте соединение.";
  } finally {
    saving.value = false;
  }
}
</script>
