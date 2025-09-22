import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ProcurementRequestDetailView from '@/views/ProcurementRequestDetailView.vue'
import ProcurementRequestCreateView from '@/views/ProcurementRequestCreateView.vue'
import ProcurementRequestUpdateView from '@/views/ProcurementRequestUpdateView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/request/:id',
      name: 'DetailView',
      component: ProcurementRequestDetailView,
      props: true,
    },
    {
      path: '/create',
      name: 'CreateRequest',
      component: ProcurementRequestCreateView,
    },
    {
      path: '/request/:id/update',
      name: 'UpdateRequest',
      component: ProcurementRequestUpdateView,
      props: true,
    },
  ],
})

export default router
