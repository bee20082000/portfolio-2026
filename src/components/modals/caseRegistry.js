import { lazy } from 'react';

export const CASE_MODAL_LOADERS = {
  maggi: () => import('../work/maggi/Modal'),
  nescafe_ice_roast: () => import('../work/nescafe_ice_roast/Modal'),
  nutifood: () => import('../work/nutifood/Modal'),
  mitsubishi: () => import('../work/mitsubishi/Modal'),
  lipton: () => import('../work/lipton/Modal'),
  axon_active: () => import('../work/axon_active/Modal'),
  tuongan: () => import('../work/tuongan/Modal'),
  thuyen_xua_food: () => import('../work/thuyen_xua_food/Modal'),
  chivas: () => import('../work/chivas/Modal'),
  lipton_tet_2024: () => import('../work/lipton_tet_2024/Modal'),
  panasonic_tho_dien: () => import('../work/panasonic_tho_dien/Modal'),
  moe: () => import('../work/moe/Modal'),
  nam_dinh_vu: () => import('../work/nam_dinh_vu/Modal'),
  social_post_2025: () => import('../work/social_post_2025/Modal'),
  social_post_2026: () => import('../work/social_post_2026/Modal'),
  santen: () => import('../work/santen/Modal'),
  nakivo: () => import('../work/nakivo/Modal'),
  suzuki_social: () => import('../work/suzuki_social/Modal'),
  icoffee: () => import('../work/icoffee/Modal'),
};

export const CASE_MODAL_COMPONENTS = Object.fromEntries(
  Object.entries(CASE_MODAL_LOADERS).map(([id, loader]) => [id, lazy(loader)])
);

const prefetchedIds = new Set();
let blogModalPrefetched = false;

export function preloadCaseModal(caseId) {
  if (!blogModalPrefetched) {
    blogModalPrefetched = true;
    import('./BlogModal').catch(() => {});
  }
  if (!caseId || prefetchedIds.has(caseId)) return;
  const loader = CASE_MODAL_LOADERS[caseId];
  if (loader) {
    prefetchedIds.add(caseId);
    loader().catch(() => {
      prefetchedIds.delete(caseId);
    });
  }
}
