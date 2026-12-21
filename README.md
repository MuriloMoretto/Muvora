<p align="center">
  <img src="docs/screenshots/icone.png" alt="Ícone do Muvora" width="120" />
</p>

<h1 align="center">Muvora</h1>

<p align="center"><strong>Tudo no seu tempo, de forma simples.</strong></p>

<p align="center">
  <a href="../../releases/latest"><img alt="Baixar o APK" src="https://img.shields.io/badge/Baixar-APK%20para%20Android-4F46E5?style=for-the-badge&logo=android&logoColor=white" /></a>
</p>

<p align="center">
  <img alt="Versão" src="https://img.shields.io/badge/vers%C3%A3o-1.0.0-4F46E5" />
  <img alt="Plataforma" src="https://img.shields.io/badge/plataforma-Android-3DDC84?logo=android&logoColor=white" />
  <img alt="Expo" src="https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" />
  <img alt="Offline" src="https://img.shields.io/badge/funciona-offline-7C3AED" />
</p>

O Muvora é uma agenda inteligente para quem quer **cadastrar aniversários, datas importantes e tarefas e ser lembrado na hora certa**, sem precisar abrir o app, sem conta e sem internet.

Nasceu de um pedido simples: "cadastrar os aniversários uma vez e esquecer do app, mas continuar sendo avisado". A partir daí, a confiabilidade dos lembretes virou o centro do projeto.

<p align="center">
  <img src="docs/screenshots/painel.png" alt="Painel" width="19%" />
  <img src="docs/screenshots/tarefas.png" alt="Tarefas" width="19%" />
  <img src="docs/screenshots/datas.png" alt="Datas" width="19%" />
  <img src="docs/screenshots/nova-data.png" alt="Nova data" width="19%" />
  <img src="docs/screenshots/ajustes.png" alt="Ajustes" width="19%" />
</p>

## Funcionalidades

**Datas importantes**
- Aniversários com a idade no aviso (por exemplo, "Maria, 60 anos") e outras datas, com categorias.
- Repetição anual: os avisos são agendados vários anos à frente, então continuam chegando mesmo que o app nunca mais seja aberto.
- Antecedência (no dia, 1, 2, 3 dias, 1 ou 2 semanas) e **horário do aviso por data**.
- Busca, filtros e agrupamento por proximidade, com contagem regressiva em cada item.

**Tarefas**
- Prazo com data e hora, lembrete com antecedência, prioridade e categoria.
- Repetição diária, semanal ou mensal: ao concluir, o prazo avança para a próxima vez.
- Adiar em um toque, busca, filtros (pendentes, hoje, atrasadas, concluídas) e agrupamento por dia.

**Painel**
- Saudação com o nome, resumo do dia, atalhos de criação, tarefas atrasadas com ações rápidas, datas de hoje e próximas.
- Cartão que mostra se o aparelho está pronto para entregar os lembretes e corrige o que faltar em um toque.

**Ajustes**
- Estado das permissões (notificações, alarmes e lembretes, bateria), entrega garantida, horário padrão e teste de notificação.

## Download e instalação

1. Abra a aba [**Releases**](../../releases/latest) e baixe o arquivo `.apk` no celular Android.
2. Abra o arquivo e, se o Android pedir, permita a instalação desta fonte.
3. Na primeira vez que criar um lembrete, aceite as três liberações: **notificações**, **alarmes e lembretes** e **bateria sem restrição**. A aba **Ajustes** mostra o estado de cada uma.

> O APK é assinado com uma chave de teste, por isso o Android avisa que a origem é desconhecida. É esperado: o app não é distribuído pela Google Play.

## Como os lembretes funcionam (e por que isso deu trabalho)

Receber um aviso na hora certa no Android é menos trivial do que parece. Estes foram os problemas enfrentados e as soluções adotadas:

| Problema | Solução |
|---|---|
| O Android 14+ nega por padrão o direito de agendar alarmes exatos, e o aviso chega atrasado | O app pede a permissão "Alarmes e lembretes" no primeiro lembrete e mostra o estado em Ajustes |
| A economia de bateria do fabricante (ex.: Samsung "Otimizado") faz o lembrete falhar, principalmente depois de reiniciar o celular | O app pede para remover a restrição de bateria e avisa no Painel quando ela voltar |
| Alarmes comuns podem ser adiados no modo Doze | Entrega garantida: os avisos são agendados como alarmes do sistema (`alarmClock`) |
| Só a próxima ocorrência de uma data anual era agendada, então sem abrir o app o ano seguinte ficava sem aviso | Datas anuais agendam até 5 anos à frente, com janela renovada a cada abertura; o número de anos diminui sozinho para respeitar o limite de alarmes do Android |
| Editar uma tarefa ao abrir o app deixava o lembrete antigo ativo (condição de corrida) | Todas as operações de agendamento passam por uma fila e releem o banco antes de cancelar ou agendar |
| 29/02 em anos não bissextos | Aniversário avisa em 28/02 nesses anos |
| Alarmes que vencem com o celular desligado se perdem | A tarefa continua visível como atrasada, com ações de concluir e adiar |

## Stack

- [Expo](https://expo.dev) (SDK 58) + React Native + **TypeScript**
- [Expo Router](https://docs.expo.dev/router/introduction/) para navegação por abas
- [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) com migrações versionadas (`PRAGMA user_version`), tudo offline
- [expo-notifications](https://docs.expo.dev/versions/latest/sdk/notifications/) para lembretes locais
- `react-native-svg` para ícones, degradês e a animação de abertura
- GitHub Actions para gerar o APK e publicar as Releases

## Estrutura

```
muvora/
├── .github/workflows/     # Build do APK e publicação de Releases
├── assets/                # Ícones e imagens
├── devlog/                # Relato de cada versão
├── docs/                  # Documentação do projeto e capturas de tela
├── backend/               # Reservado: possível API em Python no futuro
└── src/
    ├── app/               # Telas (Expo Router): Painel, Tarefas, Datas, Ajustes
    ├── components/        # Componentes reutilizáveis e formulários
    ├── constants/         # Tema, categorias e opções de lembrete
    ├── db/                # SQLite: conexão, migrações e repositórios
    ├── hooks/             # Hooks (estado dos lembretes)
    ├── services/          # Notificações, permissões, ajustes e ações de tarefa
    ├── types/             # Tipos do domínio
    └── utils/             # Datas, recorrência anual, tarefas
```

## Rodar localmente

Pré-requisitos: [Node.js](https://nodejs.org) LTS e o app **Expo Go** no celular (ou um emulador).

```bash
npm install
npx expo start
```

Escaneie o QR code com o Expo Go. Outros comandos:

```bash
npm run typecheck      # verificação de tipos
npm run lint           # lint
npx expo-doctor        # diagnóstico de dependências
```

O Expo Go serve para o visual e a navegação. Alarmes exatos, bateria e entrega garantida só podem ser validados num APK.

## Gerar o APK

O workflow [`build-apk.yml`](.github/workflows/build-apk.yml) compila o app nos servidores do GitHub (cerca de 10 minutos):

- **Teste:** aba *Actions* > *Build APK* > *Run workflow*. O APK fica como artefato por 14 dias.
- **Release:** envie uma tag e o APK é publicado na aba *Releases*:

```bash
git tag v1.0.0
git push origin v1.0.0
```

## Histórico de versões

Cada versão tem um relato em [`devlog/`](devlog/) com objetivo, o que foi feito e os problemas encontrados.

| Versão | O que trouxe |
|---|---|
| 0.1 | Estrutura inicial, camada de dados e serviço de notificações |
| 0.2 | Tela de tarefas |
| 0.2.1 / 0.2.2 | Correção das notificações e pedido de permissão de alarmes exatos |
| 0.3 | Tela de datas importantes com lembretes |
| 0.4 / 0.4.1 | Lembretes confiáveis: pedido de isenção de bateria, entrega garantida, reagendamento ao abrir e correção de lembrete antigo |
| 0.5 / 0.5.1 | Identidade visual: ícone, tela de abertura e ícones das abas |
| 0.6 / 0.6.1 | Redesenho completo, datas anuais com vários anos à frente, idade nos aniversários, prioridade e repetição em tarefas, Ajustes, abertura animada e nome do usuário |
| 1.0 | Primeira versão estável, com README e APK para download |

## Decisões de projeto

- **Sem conta e sem servidor.** Foi avaliado um login com sincronização em nuvem. Ficou de fora porque o uso principal é "cadastrar e esquecer", os lembretes já funcionam localmente e serviços gratuitos podem pausar o projeto por inatividade. A pasta `backend/` continua reservada caso isso volte a fazer sentido.
- **Janela de avisos em vez de agendamento infinito.** Datas anuais agendam alguns anos à frente e renovam a janela a cada abertura, respeitando o limite de alarmes do Android.

## Ideias para o futuro

- Backup e restauração por arquivo, para levar os dados a outro aparelho
- Modo escuro
- Ações na notificação (concluir e adiar sem abrir o app)
- Testes automatizados dos utilitários de data no CI

## Autor

Arquitetado e idealizado por **Murilo Moretto Marques**. O código foi desenvolvido com o apoio do Claude (Anthropic), em um fluxo iterativo de versões pequenas, testes em aparelho real e relatos de cada etapa.

A documentação original do projeto está em [`docs/Muvora-Documentacao-v0.1.pdf`](docs/Muvora-Documentacao-v0.1.pdf).

## Licença

A definir.
