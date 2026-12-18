import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import PokedexView from '../views/PokedexView.vue'
import StatsView from '../views/StatsView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  linkActiveClass: 'active',
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: {
        title: 'Home',
        description: 'Browse the project and jump into your collection.',
      },
    },
    {
      path: '/pokedex',
      name: 'pokedex',
      component: PokedexView,
      meta: {
        title: 'Pokédex',
        description: 'Track Pokémon, forms, use filters, and complete your collections.',
      },
    },
    {
      path: '/game',
      name: 'game',
      component: () => import('../views/GameV2View.vue'),
      meta: {
        title: 'The Game',
        description: 'Catch some Pokémon.',
      },
    },
    {
      path: '/stats',
      name: 'stats',
      component: StatsView,
      meta: {
        title: 'Stats',
        description: 'See collection completion by generation, type, and form.',
      },
    },
    {
      path: '/hunts',
      name: 'hunts',
      component: () => import('../views/HuntsView.vue'),
      meta: {
        title: 'Hunts',
        description: 'Keep track of resets for each hunt.',
      },
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('../views/AboutView.vue'),
      meta: {
        title: 'About',
        description: 'Project details.',
      },
    },
  ],
})

export default router
