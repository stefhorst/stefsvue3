import {
  RouteLocationPathRaw,
  RouteRecordRaw,
  RouteRecordRedirectOption,
} from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: undefined,
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        
        path: '',
        component: () => import('components/Whatsup.vue'),
      },
    ],
  },
  {
    path: '/login',
    component: () => import('components/Login.vue'),
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
];

export default routes;
