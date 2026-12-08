// Atalhos de navegação usados pelos componentes (expo-router).

import { router, type Href } from "expo-router";

/**
 * Troca de "aba" (barra inferior, logo do cabeçalho): limpa a pilha de telas e abre a aba,
 * para o botão voltar do Android não ficar acumulando telas de abas diferentes.
 */
export function goToTab(href: string) {
  if (router.canDismiss()) router.dismissAll();
  router.replace(href as Href);
}

/** Volta para a tela anterior; se não houver (ex.: app aberto por link), abre `fallback`. */
export function goBackOr(fallback: string) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback as Href);
}
