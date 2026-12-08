// Inicialização do Firebase (banco de dados Cloud Firestore).
//
// As chaves vêm de variáveis de ambiente `EXPO_PUBLIC_FIREBASE_*` (arquivo `.env`,
// veja `.env.example`). O Expo as "embute" no app na hora do build.
// Atenção: o Expo só substitui `process.env.EXPO_PUBLIC_...` escrito por extenso.

import { Platform } from "react-native";
import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

/** `true` quando o `.env` foi preenchido. As telas usam isso para avisar o usuário. */
export const firebaseConfigurado = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let app: FirebaseApp | null = null;
let db: Firestore | null = null;

/**
 * Devolve a instância do Firestore (criada uma única vez — padrão "singleton").
 *
 * - Android/iOS: o SDK web do Firebase roda com cache em memória (os dados lidos
 *   continuam disponíveis enquanto o app está aberto) e detecta sozinho quando
 *   precisa usar "long polling" no lugar de WebSocket.
 * - Web (`npm run web`): liga o cache persistente no IndexedDB, como antes.
 */
export function getDb(): Firestore {
  if (db) return db;

  app = getApps().length ? getApp() : initializeApp(firebaseConfig);

  try {
    db =
      Platform.OS === "web"
        ? initializeFirestore(app, {
            localCache: persistentLocalCache({
              tabManager: persistentMultipleTabManager(),
            }),
          })
        : initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
  } catch {
    // Já inicializado (ex.: fast refresh) ou IndexedDB indisponível: usa o modo padrão.
    db = getFirestore(app);
  }
  return db;
}
