import { ref, watch } from 'vue'

import { randomName } from '@/api'

const KEY = 'group-chat:username'
const username = ref(localStorage.getItem(KEY) || randomName())

watch(username, (v) => {
  const name = v.trim()
  if (name) localStorage.setItem(KEY, name)
})

export function useUsername() {
  return { username, shuffle: () => (username.value = randomName()) }
}
