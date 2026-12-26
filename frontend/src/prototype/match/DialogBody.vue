<!-- PROTOTYPE: the wording and buttons of a dialog. Each variant decides where it appears. -->
<script setup lang="ts">
import { LATE_TEXT, type FakeMatch } from './fakeMatch'

defineProps<{ match: FakeMatch }>()
</script>

<template>
  <div v-if="match.dialog?.kind === 'confirm'">
    <p>
      <strong>{{ match.dialog.name }}</strong>
    </p>
    <p>{{ match.dialog.late ? LATE_TEXT : 'Biztosan lemondod?' }}</p>
    <p v-if="match.dialog.own">
      <small>
        Meccsenként egyszer mondhatod le. Ha újra jelentkezel, azt már nem tudod lemondani.
      </small>
    </p>
    <div class="actions">
      <button @click="match.closeDialog()">Mégsem</button>
      <button class="danger" @click="match.confirmCancel()">Lemondom</button>
    </div>
  </div>
  <div v-else-if="match.dialog">
    <p>{{ match.dialog.text }}</p>
    <div class="actions">
      <button class="primary" @click="match.closeDialog()">Rendben</button>
    </div>
  </div>
</template>

<style scoped>
.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}
</style>
