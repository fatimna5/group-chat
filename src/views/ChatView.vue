<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

import {
  connectChat,
  getGroup,
  randomName,
  type ChatMessage,
  type Group,
  type ServerEvent,
} from '@/api'

const props = defineProps<{ id: string }>()

const group = ref<Group | null>(null)
const notFound = ref(false)
const username = ref(randomName())
const joined = ref(false)
const messages = ref<ChatMessage[]>([])
const online = ref(0)
const draft = ref('')
const status = ref<'connecting' | 'open' | 'closed'>('connecting')
const list = ref<HTMLElement | null>(null)
let socket: WebSocket | null = null

async function scrollDown() {
  await nextTick()
  list.value?.scrollTo({ top: list.value.scrollHeight })
}

function join() {
  const name = username.value.trim() || randomName()
  username.value = name
  joined.value = true
  status.value = 'connecting'
  socket = connectChat(props.id, name)
  socket.onopen = () => (status.value = 'open')
  socket.onclose = () => (status.value = 'closed')
  socket.onmessage = (ev) => {
    const data = JSON.parse(ev.data) as ServerEvent
    if (data.type === 'history') messages.value = data.messages
    else if (data.type === 'message') messages.value.push(data.message)
    else online.value = data.count
    void scrollDown()
  }
}

function send() {
  const text = draft.value.trim()
  if (!text || socket?.readyState !== WebSocket.OPEN) return
  socket.send(JSON.stringify({ text }))
  draft.value = ''
}

onMounted(async () => {
  group.value = await getGroup(props.id)
  notFound.value = !group.value
})
onBeforeUnmount(() => socket?.close())
</script>

<template>
  <p v-if="notFound">Group tidak ditemukan. <RouterLink to="/">Kembali</RouterLink></p>
  <template v-else-if="group">
    <h2>{{ group.name }}</h2>

    <form v-if="!joined" class="row" @submit.prevent="join">
      <input v-model="username" placeholder="Nama kamu" maxlength="30" />
      <button>Masuk</button>
    </form>

    <template v-else>
      <small>
        Sebagai <b>{{ username }}</b> · {{ online }} online · {{ status }}
      </small>
      <div ref="list" class="messages">
        <div v-for="m in messages" :key="m.id" class="msg" :class="{ mine: m.author === username }">
          <b>{{ m.author }}</b>
          <span>{{ m.text }}</span>
          <time>{{ new Date(m.createdAt).toLocaleTimeString() }}</time>
        </div>
      </div>
      <form class="row" @submit.prevent="send">
        <input v-model="draft" placeholder="Tulis pesan…" maxlength="2000" />
        <button :disabled="status !== 'open'">Kirim</button>
      </form>
    </template>
  </template>
</template>

<style scoped>
.messages {
  height: 55vh;
  overflow-y: auto;
  background: #fff;
  border: 1px solid #e1e4e8;
  border-radius: 6px;
  padding: 0.5rem;
  margin: 0.5rem 0;
}
.msg {
  display: flex;
  flex-direction: column;
  margin-bottom: 0.5rem;
}
.msg.mine b {
  color: #2563eb;
}
.msg time {
  font-size: 0.7rem;
  color: #6b7280;
}
</style>
