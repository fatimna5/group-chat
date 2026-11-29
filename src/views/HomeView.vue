<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import { createGroup, listGroups, type Group } from '@/api'

const router = useRouter()
const groups = ref<Group[]>([])
const name = ref('')
const error = ref('')
const loading = ref(true)
const creating = ref(false)
const search = ref('')
const sort = ref<'newest' | 'oldest' | 'name'>('newest')
const sortItems = [
  { label: 'Terbaru', value: 'newest' },
  { label: 'Terlama', value: 'oldest' },
  { label: 'Nama A–Z', value: 'name' },
]

const visible = computed(() => {
  const q = search.value.trim().toLowerCase()
  const list = groups.value.filter((g) => g.name.toLowerCase().includes(q))
  return list.sort((a, b) =>
    sort.value === 'name'
      ? a.name.localeCompare(b.name)
      : sort.value === 'oldest'
        ? a.createdAt.localeCompare(b.createdAt)
        : b.createdAt.localeCompare(a.createdAt),
  )
})

async function load() {
  loading.value = true
  error.value = ''
  try {
    groups.value = await listGroups()
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

async function submit() {
  const value = name.value.trim()
  if (!value) return
  creating.value = true
  error.value = ''
  try {
    const group = await createGroup(value)
    name.value = ''
    await router.push({ name: 'chat', params: { id: group.id } })
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    creating.value = false
  }
}

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

onMounted(load)
</script>

<template>
  <div class="space-y-8">
    <UCard>
      <template #header>
        <h1 class="font-semibold">Buat group chat baru</h1>
      </template>
      <form class="flex gap-2" @submit.prevent="submit">
        <UInput
          v-model="name"
          class="flex-1"
          placeholder="Nama group"
          :maxlength="60"
          aria-label="Nama group"
        />
        <UButton type="submit" icon="i-lucide-plus" :loading="creating" :disabled="!name.trim()">
          Buat
        </UButton>
      </form>
    </UCard>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="error"
      :actions="[{ label: 'Coba lagi', color: 'error', variant: 'outline', onClick: load }]"
    />

    <section class="space-y-3" aria-labelledby="list-title">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 id="list-title" class="font-semibold">
          Daftar group chat
          <UBadge v-if="!loading" :label="String(groups.length)" variant="subtle" color="neutral" />
        </h2>
        <div class="flex gap-2">
          <UInput
            v-model="search"
            icon="i-lucide-search"
            placeholder="Cari group…"
            aria-label="Cari group"
          />
          <USelect v-model="sort" :items="sortItems" class="w-36" aria-label="Urutkan" />
        </div>
      </div>

      <div v-if="loading" class="space-y-2">
        <USkeleton v-for="i in 3" :key="i" class="h-16 w-full" />
      </div>
      <UEmpty
        v-else-if="!groups.length"
        icon="i-lucide-message-square-plus"
        title="Belum ada group chat"
        description="Buat group pertama kamu di atas."
      />
      <UEmpty
        v-else-if="!visible.length"
        icon="i-lucide-search-x"
        title="Tidak ada hasil"
        :description="`Tidak ada group yang cocok dengan “${search}”.`"
      />
      <ul v-else class="space-y-2">
        <li v-for="g in visible" :key="g.id">
          <RouterLink
            :to="{ name: 'chat', params: { id: g.id } }"
            class="flex items-center gap-3 rounded-lg border border-default bg-default p-4 transition hover:bg-elevated focus-visible:outline-2 focus-visible:outline-primary"
          >
            <UIcon name="i-lucide-users" class="size-5 text-primary" />
            <span class="flex-1 truncate font-medium">{{ g.name }}</span>
            <span class="text-xs text-muted">{{ fmt(g.createdAt) }}</span>
            <UIcon name="i-lucide-chevron-right" class="size-4 text-muted" />
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>
