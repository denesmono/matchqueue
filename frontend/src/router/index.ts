import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      // PROTOTYPE (issue #4): the dev server shows the Match screen variants here.
      component: import.meta.env.DEV
        ? () => import('../prototype/match/MatchPrototype.vue')
        : HomeView,
    },
  ],
})

export default router
