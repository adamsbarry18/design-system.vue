import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import i18n from '@/i18n';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/DemoHome.vue'),
    meta: { titleKey: 'ds.nav.home' },
  },
  {
    path: '/showcase',
    name: 'showcase',
    component: () => import('@/views/DemoShowcase.vue'),
    meta: { titleKey: 'ds.nav.showcase' },
  },
  {
    path: '/404',
    name: '404',
    component: () => import('@/views/NotFound.vue'),
    meta: { titleKey: 'not-found.404.page.title' },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404',
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    return { top: 0 };
  },
});

router.afterEach((to) => {
  const titleKey = typeof to.meta.titleKey === 'string' ? to.meta.titleKey : '';
  const pageTitle = titleKey ? String(i18n.global.t(titleKey)) : '';
  document.title = pageTitle ? `${pageTitle} · Design System` : 'Design System';
});

export default router;
