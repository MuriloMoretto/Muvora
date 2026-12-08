# Relato v0.5 — Identidade visual (ícones e tela de inicialização)

## Objetivo
Dar uma cara ao Muvora: ícone do app, tela de inicialização e ícones das abas Painel, Tarefas e Datas, seguindo a opção B (letra M com selo de check).

## O que foi feito
- **Ícone do app** (`icon.png`, ícone adaptativo do Android com fundo, primeiro plano e versão monocromática, `favicon.png`) gerados a partir do mesmo desenho: M branco com selo de check amarelo sobre degradê índigo→violeta.
- **Tela de inicialização**: fundo índigo (#4F46E5) com o M centralizado, via plugin `expo-splash-screen`.
- **Ícones das abas** (`TabIcon.tsx`, com `react-native-svg`): grade para Painel, check em círculo para Tarefas, calendário para Datas. Aba ativa em índigo, inativa em cinza.
- Versão 0.5.0.

## Problemas encontrados e soluções
- **Primeira versão do M parecia a letra N**: refeito com o traço do meio em V, para ler como M.
- **Splash mostrava um quadrado fantasma atrás do símbolo**: na tela de inicialização o símbolo é usado sem o fundo do ícone.
- **Ícones adaptativos do Android são cortados em formatos variados**: o símbolo foi reduzido para ficar na área segura.
