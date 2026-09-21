import {
  createRouter,
  createWebHistory,
  createWebHashHistory,
} from 'vue-router';
import routes from './routes';

const createHistory =
  process.env.VUE_ROUTER_MODE === 'history'
    ? createWebHistory
    : createWebHashHistory;

const router = createRouter({
  scrollBehavior: () => ({
    left: 0,
    top: 0,
  }),
  routes,

  history: createHistory(process.env.VUE_ROUTER_BASE),
});

router.onError((error) => {
  if (
    !/Failed to fetch dynamically imported module|Importing a module script failed/i.test(
      error.message,
    )
  ) {
    return;
  }

  const reloadKey = 'lazy-chunk-reload';
  if (!sessionStorage.getItem(reloadKey)) {
    sessionStorage.setItem(reloadKey, 'true');
    window.location.reload();
  }
});

export default router;
