# Feira de Ciências — IFSULDEMINAS Campus Muzambinho

Aplicativo da feira (FECT) feito em **React Native + Expo (expo-router) + TypeScript**, com banco de dados
**Firebase (Cloud Firestore)**. Roda no **Android**, no **iOS** e também no **navegador** (Expo Web),
e o **APK Android** é gerado pelo próprio Expo.

> Este app foi migrado de Next.js + Capacitor para React Native. As telas, rotas, regras de
> acesso e o CRUD no Firestore continuam os mesmos.

## O que o app faz

| Perfil | O que pode fazer |
| --- | --- |
| Visitante | Ver programação, lista/detalhe dos projetos e a premiação |
| Aluno | Ver a nota e o feedback do próprio projeto (em tempo real) |
| Professor | Avaliar projetos **e fazer o CRUD completo de projetos** |

### CRUD (coleção `projetos` no Firestore)

| Operação | Onde no app | Função (`src/lib/projectsService.ts`) |
| --- | --- | --- |
| **C**reate | Avaliar → Gerenciar projetos → *Novo projeto* | `criarProjeto` |
| **R**ead | Projetos, Detalhe, Premiação, Avaliar, Aluno (tempo real) | `ouvirProjetos` / `ouvirProjeto` |
| **U**pdate | Gerenciar → lápis (editar) e Avaliar → nota/feedback | `atualizarProjeto` / `salvarAvaliacao` |
| **D**elete | Gerenciar → lixeira | `excluirProjeto` |

> O login ainda é **simulado** (escolhe-se um nome da lista; fica no `AsyncStorage` do celular). Veja `firestore.rules`.

## 1. Baixar o projeto

Antes, instale o **[Node.js](https://nodejs.org) versão 22 ou mais nova** (ele já traz o `npm`).
Para conferir a versão instalada: `node -v`.

Escolha **uma** das duas formas de baixar:

- **Com Git** (precisa do [Git](https://git-scm.com) instalado):

  ```bash
  git clone https://github.com/Lara-Viana/App-FECT-Feira-de-Ciencias.git
  cd App-FECT-Feira-de-Ciencias
  ```

- **Sem Git:** abra <https://github.com/Lara-Viana/App-FECT-Feira-de-Ciencias> → botão verde **Code** →
  **Download ZIP**. Extraia o `.zip` e abra um terminal dentro da pasta extraída (a que tem o arquivo `package.json`).

> **Windows:** se aparecer o erro `Filename too long`, baixe em uma pasta de caminho curto (ex.: `C:\projetos`)
> ou use `git clone -c core.longpaths=true <endereço>`.

## 2. Rodar o app

Dentro da pasta do projeto:

1. Crie o arquivo de configuração do banco. **Não precisa alterar nada nele:** o Firebase do trabalho já está preenchido.

   ```bash
   cp .env.example .env
   ```

   No Prompt de Comando do Windows, use: `copy .env.example .env`.

2. Instale as dependências (precisa de internet e pode demorar alguns minutos):

   ```bash
   npm install
   ```

3. Inicie o servidor do Expo:

   ```bash
   npm start
   ```

4. Escolha onde abrir:
   - **No celular (mais fácil):** instale o app **Expo Go** (Play Store / App Store), conecte o celular na
     mesma rede Wi-Fi do computador e leia o QR Code que aparece no terminal.
   - **No emulador Android:** com o Android Studio e um emulador aberto, aperte `a` no terminal.
   - **No navegador:** aperte `w` no terminal (ou rode `npm run web`). Use F12 → ícone de celular.

   Para parar, aperte `Ctrl + C` no terminal.

O banco já tem os projetos de exemplo. Se a lista estiver vazia, entre como **Professor → Gerenciar projetos →
Carregar projetos de exemplo**.

> Mudou o `.env`? Reinicie com `npx expo start --clear` para o Expo ler os valores novos.

> **Windows (PowerShell):** se o `npm` for bloqueado com a mensagem de que a execução de scripts está desabilitada,
> use o **Prompt de Comando** (cmd) no lugar do PowerShell.

## Opcional: usar outro projeto Firebase

1. Acesse <https://console.firebase.google.com> → **Adicionar projeto**.
2. **Criação → Firestore Database → Criar banco de dados** (região `southamerica-east1`, modo produção).
3. Aba **Regras** → cole o conteúdo de `firestore.rules` → **Publicar**.
4. **Configurações do projeto (engrenagem) → Seus aplicativos → ícone Web `</>`** → registre o app e copie o `firebaseConfig`.
5. No seu `.env`, troque os valores pelos do novo projeto (as variáveis começam com `EXPO_PUBLIC_`).

## 3. Gerar o APK (Android)

**Sem instalar nada:** o GitHub Actions (`.github/workflows/build-apk.yml`) gera o APK a cada envio (push) para a
`main` ou a `feature/firebase-crud-apk`. Para baixar: aba **Actions** do repositório → **Gerar APK** → abra uma
execução concluída → **Artifacts** → `fect-apk` (precisa estar logado no GitHub; o `.apk` vem dentro de um `.zip`).
O workflow usa a configuração do Firebase escrita no próprio arquivo, e não o `.env`.

**No seu computador**, os pré-requisitos são **JDK 17** e **Android SDK** (instalados com o Android Studio) e o
`.env` preenchido:

```bash
npm run android:apk        # Windows (Prompt de Comando)
npm run android:apk:unix   # Linux / macOS / Git Bash
```

Isso gera a pasta `android/` (projeto nativo, criado pelo `expo prebuild` a partir do `app.json` — não é
versionada) e compila o APK em `android/app/build/outputs/apk/release/app-release.apk`.

> O APK é assinado com a chave de debug: serve para instalar e testar, não para a Play Store.
> Alternativa na nuvem da Expo: `npx eas-cli build -p android --profile preview` (precisa de conta Expo).

## Estrutura principal

```
src/
  app/                         # Telas (expo-router: cada arquivo é uma rota)
    _layout.tsx                # fontes, AuthProvider, navegação em pilha (Stack)
    index.tsx                  # Início — evento e cronograma
    login.tsx                  # Login simulado — professor / aluno / visitante
    projetos/index.tsx         # Lista de projetos (Firestore) com filtro por área
    projetos/detalhe.tsx       # Detalhe:  /projetos/detalhe?id=...
    premiacao.tsx              # Pódio calculado pelas notas
    avaliador/index.tsx        # Painel do professor
    avaliador/avaliar.tsx      # Nota + feedback (UPDATE)
    avaliador/gerenciar.tsx    # Lista com editar / excluir (READ / DELETE)
    avaliador/editar.tsx       # Formulário criar/editar (CREATE / UPDATE)
    aluno.tsx                  # Nota e feedback do aluno
  components/                  # Header, TopBar, BottomNav, PageShell, ProjectCard, Field, OptionList...
  context/AuthContext.tsx      # Sessão simulada (AsyncStorage)
  hooks/useProjects.ts         # Leitura em tempo real do Firestore
  lib/firebase.ts              # Inicialização do Firebase
  lib/projectsService.ts       # CRUD no Firestore
  lib/navigation.ts            # Atalhos de navegação (trocar de aba, voltar)
  lib/mockData.ts              # Tipos + dados de exemplo (seed) + evento/cronograma
  theme.ts                     # Cores, fontes e estilos compartilhados
app.json                       # Configuração do Expo (nome, ícone, pacote Android)
firestore.rules                # Regras de segurança do banco
```
