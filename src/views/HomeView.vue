<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import { createGroup, listGroups, type Group } from '@/api'

const router = useRouter()
const groups = ref<Group[]>([])
const name = ref('')
const error = ref('')
const loading = ref(true)

async function load() {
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
  try {
    const group = await createGroup(value)
    name.value = ''
    await router.push({ name: 'chat', params: { id: group.id } })
  } catch (e) {
    error.value = (e as Error).message
  }
}

onMounted(load)
</script>

<template>
  <h2>Buat group chat</h2>
  <form class="row" @submit.prevent="submit">
    <input v-model="name" placeholder="Nama group" maxlength="60" />
    <button :disabled="!name.trim()">Buat</button>
  </form>
  <p v-if="error" class="err">{{ error }}</p>

  <h2>Daftar group chat</h2>
  <p v-if="loading">Memuat…</p>
  <p v-else-if="!groups.length">Belum ada group chat.</p>
  <ul class="list">
    <li v-for="g in groups" :key="g.id">
      <RouterLink :to="{ name: 'chat', params: { id: g.id } }">{{ g.name }}</RouterLink>
    </li>
  </ul>
</template>

<style scoped>
.list {
  list-style: none;
  padding: 0;
}
.list li {
  background: #fff;
  border: 1px solid #e1e4e8;
  border-radius: 6px;
  margin-bottom: 0.5rem;
}
.list a {
  display: block;
  padding: 0.75rem 1rem;
  color: inherit;
  text-decoration: none;
}
.err {
  color: #b42318;
}
</style>
