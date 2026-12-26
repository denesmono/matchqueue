<!-- PROTOTYPE: name + Role form for signing up a Guest. -->
<script setup lang="ts">
import { ref } from 'vue'
import { roleLabel, type FakeMatch, type Role } from './fakeMatch'

const props = defineProps<{ match: FakeMatch }>()
const emit = defineEmits<{ done: [] }>()

const name = ref('')
const role = ref<Role>('FIELD')
const error = ref<string | null>(null)

function submit() {
  error.value = props.match.addGuest(name.value, role.value)
  if (!error.value) emit('done')
}
</script>

<template>
  <!-- @submit.prevent stops the browser from reloading the page -->
  <form class="guest" @submit.prevent="submit">
    <label for="guest-name">Vendég neve</label>
    <input id="guest-name" v-model="name" maxlength="30" autocomplete="off" />
    <label for="guest-role">Poszt</label>
    <select id="guest-role" v-model="role">
      <option v-for="(label, key) in roleLabel" :key="key" :value="key">{{ label }}</option>
    </select>
    <p v-if="error" class="error">{{ error }}</p>
    <div class="actions">
      <button type="button" @click="emit('done')">Mégsem</button>
      <button type="submit" class="primary">Beírom</button>
    </div>
  </form>
</template>

<style scoped>
.guest {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 0.75rem;
}
.error {
  color: var(--pt-danger);
  margin: 0;
}
</style>
