# Muvora

> **Tudo no seu tempo, de forma simples.**

Muvora é um aplicativo mobile de organização cotidiana: uma "agenda inteligente" para registrar datas importantes, acompanhar tarefas e receber lembretes no momento certo, reduzindo esquecimentos e facilitando o planejamento pessoal e profissional.

A documentação completa do projeto está em [`docs/Muvora-Documentacao-v0.1.pdf`](docs/Muvora-Documentacao-v0.1.pdf).

## Status

**Versão 0.6.** O Muvora já funciona de ponta a ponta: tarefas, datas importantes e lembretes locais confiáveis, com identidade visual própria. O histórico de cada versão está em [`devlog/`](devlog/).

## Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| Painel | Resumo do dia, tarefas atrasadas com ação de adiar, datas de hoje e próximas, atalhos de criação e estado dos lembretes |
| Datas importantes | Aniversários (com idade) e outras datas, repetição anual, antecedência e horário do aviso por data, busca e filtros |
| Tarefas | Prazo, prioridade, repetição (diária, semanal, mensal), categorias, adiar, busca e filtros |
| Lembretes | Notificações locais agendadas como alarmes do sistema; datas anuais são agendadas vários anos à frente |
| Ajustes | Estado das permissões (notificações, alarmes, bateria), entrega garantida, horário padrão e teste de notificação |

**Fora do escopo por enquanto:** integração com WhatsApp, inteligência artificial, contas e sincronização em nuvem e compartilhamento entre usuários.

## Princípios

Simplicidade de uso · confiabilidade dos lembretes · funcionamento offline · organização do código · evolução incremental · desenvolvimento orientado por testes e feedback de usuários.

## Stack

- [Expo](https://expo.dev) (SDK 58) + React Native + **TypeScript**
- [Expo Router](https://docs.expo.dev/router/introduction/) para navegação (arquivos em `src/app`)
- [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) para armazenamento local (offline)
- [expo-notifications](https://docs.expo.dev/versions/latest/sdk/notifications/) para lembretes locais

> **Sobre Python:** Expo/React Native é JavaScript/TypeScript, então o app mobile não é escrito em Python. A pasta [`backend/`](backend/README.md) está reservada para uma possível API em Python (FastAPI) em versões futuras.

## Estrutura

```
muvora/
├── docs/                  # Documentação do projeto (PDF)
├── backend/               # Reservado: API Python futura (fora do MVP)
├── assets/                # Ícones e imagens
├── devlog/                # Relatos de cada versão
└── src/
    ├── app/               # Telas (Expo Router): Painel, Tarefas, Datas, Ajustes
    ├── components/        # Componentes reutilizáveis
    ├── constants/         # Tema e categorias
    ├── db/                # SQLite: conexão, migrações e repositórios
    ├── services/          # Notificações locais (agendar/cancelar/atualizar)
    ├── types/             # Tipos TypeScript do domínio
    └── utils/             # Utilitários (datas, recorrência anual)
```

## Como rodar

Pré-requisitos: [Node.js](https://nodejs.org) LTS e o app **Expo Go** no celular (ou um emulador).

```bash
npm install
npx expo start
```

Escaneie o QR code com o Expo Go. Outros comandos úteis:

```bash
npm run typecheck      # verificação de tipos
npm run lint           # lint
npx expo-doctor        # diagnóstico de dependências
```

> ⚠️ Notificações **locais** funcionam no Expo Go; para recursos de push (futuros) é necessário um [development build](https://docs.expo.dev/develop/development-builds/introduction/). Instale novas dependências sempre com `npx expo install <pacote>`.

## Próximos passos

- [ ] Tela de tarefas: lista, formulário e marcar como concluída
- [ ] Tela de datas importantes: lista, formulário e repetição anual
- [ ] Chamar `syncTaskReminder` / `syncDateReminder` ao criar, editar e excluir
- [ ] Reagendar a próxima ocorrência de datas com repetição anual
- [ ] Testes unitários (utilitários de data e repositórios)
- [ ] Ícone e splash definitivos

## Autor

Arquitetado e idealizado por **Murilo Moretto Marques**.

## Licença

A definir.
