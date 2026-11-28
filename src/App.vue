<script setup lang="ts"></script>

<template>
  <header class="top">
    <RouterLink to="/">Group Chat</RouterLink>
  </header>
  <main><RouterView /></main>
</template>

<style>
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #f4f5f7;
  color: #1f2328;
}
.top {
  background: #2563eb;
  padding: 0.75rem 1rem;
}
.top a {
  color: #fff;
  font-weight: 700;
  text-decoration: none;
}
main {
  max-width: 640px;
  margin: 1rem auto;
  padding: 0 1rem;
}
input,
button {
  font: inherit;
  padding: 0.5rem 0.75rem;
  border: 1px solid #c8ccd1;
  border-radius: 6px;
}
button {
  background: #2563eb;
  color: #fff;
  border-color: #2563eb;
  cursor: pointer;
}
button:disabled {
  opacity: 0.5;
}
.row {
  display: flex;
  gap: 0.5rem;
}
.row input {
  flex: 1;
}
</style>
