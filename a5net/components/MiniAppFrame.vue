<template>
  <div class="fixed inset-0 flex flex-col bg-ink" :style="{ '--app-accent': data.app.themeColor }">
    <iframe
      :key="reloadKey"
      :src="data.app.url"
      :title="data.app.name"
      class="flex-1 w-full border-0 bg-ink"
      sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
      referrerpolicy="strict-origin-when-cross-origin"
      allow="fullscreen; clipboard-write"
    ></iframe>

    <nav
      class="flex items-center justify-between gap-2 border-t border-line/50 bg-ink/95 px-3 backdrop-blur-2xl"
      style="padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 6px); padding-top: 6px"
      aria-label="Управление приложением"
    >
      <a :href="data.backUrl" class="flex h-10 w-10 items-center justify-center rounded-xl text-bone active:scale-90" aria-label="Назад к приложениям">←</a>
      <div class="min-w-0 flex-1 truncate text-center text-sm font-semibold text-bone">{{ data.app.name }}</div>
      <button type="button" class="flex h-10 w-10 items-center justify-center rounded-xl text-bone active:scale-90" aria-label="Обновить" @click="reload">↻</button>
      <a :href="data.app.url" target="_blank" rel="noopener noreferrer" class="flex h-10 w-10 items-center justify-center rounded-xl text-bone active:scale-90" aria-label="Открыть во вкладке">↗</a>
      <a :href="data.backUrl" class="flex h-10 items-center justify-center rounded-xl px-3 text-sm text-ember active:scale-90" aria-label="Закрыть приложение">✕</a>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

const props = defineProps<{
  data: {
    app: { name: string; url: string; themeColor: string };
    backUrl: string;
  };
}>();

const reloadKey = ref(0);
function reload() {
  reloadKey.value += 1;
}
</script>
