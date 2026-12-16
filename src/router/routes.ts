import { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        alias: '/whatsup',
        name: 'whatsup',
        component: () => import('components/Whatsup.vue'),
      },
      {
        path: 'dyn/:base_id/:modus/:typ',
        component: () => import('components/DynComponent.vue'),
      },
      {
        path: 'fullscreen/:base_id/:field_id/:inputtype',
        name: 'fullscreen-field',
        component: () => import('components/FullscreenField.vue'),
      },
      {
        path: 'static/:base_id/:modus/:typ',
        component: () => import('components/StaticTableComponent.vue'),
      },
      {
        path: 'service',
        name: 'Einstellungen',
        component: () => import('../components/Service.vue'),
      },
      {
        path: 'feeds/:base_id',
        component: () => import('components/Feeds.vue'),
      },
      {
        path: 'srch/:srchtext/:typ/:searchtype',
        name: 'linksrch',
        component: () => import('../components/SrcResultComponent.vue'),
      },
      {
        path: 'days/:day/:ansicht/:direction/:horizontal',
        name: '',
        component: () => import('components/Calender.vue'),
      },
      {
        path: 'album/:day/:ansicht/:direction/:horizontal',
        name: 'album',
        component: () => import('../components/Album.vue'),
      },
      {
        path: 'chatting',
        name: 'chatting',
        component: () => import('../components/Chatting.vue'),
      },
      {
        path: 'chatting/list',
        name: 'list',
        component: () => import('../components/ChattingList.vue'),
      },
      {
        path: 'kurse',
        component: () => import('components/KursComponent.vue'),
      },
      {
        path: 'grid/:typ',
        name: 'grid',
        component: () => import('../components/GridComponent.vue'),
      },
      {
        path: 'rechte',
        component: () => import('components/Rechte.vue'),
      },
    ],
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../components/Login.vue'),
  },
  {
    path: '/forgotpassword',
    name: 'Passwort vergessen',
    component: () => import('components/ForgotPassword.vue'),
    props: { changePassword: false },
  },
  {
    path: '/changepassword',
    name: 'Passwort ändern',
    component: () => import('components/ForgotPassword.vue'),
    props: { changePassword: true },
  },
  { path: '/anmelden', name: 'Neu anmelden', redirect: '/login' },
  { path: '/wasistlos', name: 'Was ist los', redirect: '/' },

  {
    path: '/gallery/:base_id',
    component: () => import('../components/Gallery.vue'),
  },

  {
    path: '/dynchild/:base_id/:modus/:typ/:value_id',
    component: () => import('../components/DynComponent.vue'),
    props: true,
  },

  /*
  { path: '/webrtc', component: () => import('components/WebRtc.vue') },

 */

  {
    path: '/kalender',
    name: 'Kalender',
    redirect: `/days/${new Date().getFullYear()}-${
      new Date().getMonth() + 1
    }-${new Date().getDate()}/1/0/false`,
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('../pages/ErrorNotFound.vue'),
  },
];

export default routes;
