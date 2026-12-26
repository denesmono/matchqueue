<!-- PROTOTYPE variant A "Névsor": the list is the page, actions stay at the bottom. -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import DialogBody from './DialogBody.vue'
import GuestForm from './GuestForm.vue'
import {
  MATCH_PRICE,
  RULES_URL,
  cancelNote,
  fmtFt,
  fmtStamp,
  roleLabel,
  type FakeMatch,
} from './fakeMatch'

const props = defineProps<{ match: FakeMatch }>()
const guestOpen = ref(false)
const sections = computed(() => [
  { key: 'in', rows: props.match.lists.attendees },
  { key: 'wait', rows: props.match.lists.waitlist },
])
</script>

<template>
  <main class="a">
    <header>
      <h1>MatchQueue</h1>
      <a class="rules" :href="RULES_URL" target="_blank" rel="noopener">Szabályok</a>
    </header>

    <section class="match">
      <h2>19:00–20:30 @ Bikás park</h2>
      <p class="date">kedd, 2026.12.29.</p>
      <p class="status" :class="match.status.tone">{{ match.status.text }}</p>
      <p class="price">
        Pályadíj: {{ fmtFt(MATCH_PRICE) }}
        <span v-if="match.perPerson !== null">
          <br />Fejenként: <strong>{{ fmtFt(match.perPerson) }}</strong>
          <template v-if="!match.closed"> (a létszámtól függően változik)</template>
        </span>
      </p>
    </section>

    <div class="list-head">
      <span>{{ match.attendeeCount }}/14 fő</span>
      <button @click="match.refresh()">{{ match.refreshed ? 'Frissítve' : 'Frissítés' }}</button>
    </div>

    <p v-if="match.activeCount === 0" class="empty">Még senki nem jelentkezett.</p>

    <!-- one list per section; the dashed line appears above the second one -->
    <template v-for="section in sections" :key="section.key">
      <p v-if="section.key === 'wait' && section.rows.length" class="line">Várólista</p>
      <ul>
        <li
          v-for="row in section.rows"
          :key="row.signUp.id"
          :class="{ mine: row.mine, cancelled: row.signUp.cancelledAt }"
        >
          <span class="number">{{ row.number }}</span>
          <span class="entry">
            <span class="text">
              {{ fmtStamp(row.signUp.at) }} - <strong>{{ row.signUp.name }}</strong> ({{
                roleLabel[row.signUp.role]
              }})<template v-if="row.signUp.guestOf"> - beírta: {{ row.signUp.guestOf }}</template>
            </span>
            <em v-if="row.signUp.optional">(a megjelenés nem kötelező)</em>
            <small v-if="row.signUp.cancelledAt">{{ cancelNote(row.signUp) }}</small>
          </span>
          <button v-if="row.canCancel" class="danger" @click="match.askCancel(row.signUp.id)">
            Lemondás
          </button>
        </li>
      </ul>
    </template>

    <footer v-if="!match.closed">
      <p v-if="match.signUpBlock && !match.mySignUp" class="reason">{{ match.signUpBlock }}</p>
      <p v-else-if="match.guestBlock" class="reason">{{ match.guestBlock }}</p>
      <div class="buttons">
        <button
          v-if="!match.mySignUp"
          class="primary"
          :disabled="!!match.signUpBlock"
          @click="match.signUp()"
        >
          Jelentkezem
        </button>
        <button :disabled="!!match.guestBlock" @click="guestOpen = true">Vendég beírása</button>
      </div>
    </footer>

    <div v-if="match.dialog || guestOpen" class="backdrop">
      <div class="modal" role="dialog" aria-modal="true">
        <DialogBody v-if="match.dialog" :match="match" />
        <GuestForm v-else :match="match" @done="guestOpen = false" />
      </div>
    </div>
  </main>
</template>

<style scoped>
header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
h1 {
  font-size: 1.25rem;
  margin: 0;
}
.rules {
  border: 2px solid var(--pt-pitch);
  border-radius: 999px;
  padding: 0.35rem 1rem;
  font-weight: 700;
  text-decoration: none;
}
.match h2 {
  font-size: 1.5rem;
  margin: 1rem 0 0;
}
.date,
.price {
  color: var(--pt-muted);
  margin: 0 0 0.5rem;
}
.status {
  margin: 0.5rem 0;
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  background: var(--pt-surface);
  border: 1px solid var(--pt-line);
}
.status.warn,
.status.off {
  background: var(--pt-warn-bg);
  color: var(--pt-warn-ink);
}
.status.done,
.status.off {
  font-weight: 700;
}
.list-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 700;
  border-bottom: 2px solid var(--pt-ink);
  padding-bottom: 0.35rem;
}
ul {
  list-style: none;
  margin: 0;
  padding: 0;
  font-variant-numeric: tabular-nums;
}
li {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  padding: 0.5rem 0.25rem;
  border-bottom: 1px solid var(--pt-line);
}
li.mine {
  background: var(--pt-mine);
}
.number {
  width: 1.75rem;
  align-self: flex-start;
}
.entry {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.cancelled .text {
  text-decoration: line-through;
  color: var(--pt-muted);
}
small {
  color: var(--pt-muted);
}
.line {
  margin: 0.75rem 0 0;
  border-bottom: 3px dashed var(--pt-ink);
  text-align: center;
  font-weight: 700;
}
.empty,
.reason {
  color: var(--pt-muted);
}
footer {
  position: sticky;
  /* sits just above the prototype switcher */
  bottom: 10rem;
  background: var(--pt-bg);
  border-top: 1px solid var(--pt-line);
  padding: 0.5rem 0;
}
.reason {
  margin: 0 0 0.35rem;
  font-size: 0.9rem;
}
.buttons {
  display: flex;
  gap: 0.5rem;
}
.buttons button {
  flex: 1;
}
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 5;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgb(0 0 0 / 0.55);
}
.modal {
  background: var(--pt-surface);
  border-radius: 0.75rem;
  padding: 1.25rem;
  width: 100%;
  max-width: 24rem;
  max-height: 80%;
  overflow-y: auto;
}
</style>
