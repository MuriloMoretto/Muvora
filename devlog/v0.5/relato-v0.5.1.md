# Relato v0.5.1 — Correção do ícone descentralizado

## Objetivo
Corrigir o ícone do app, que aparecia deslocado para a esquerda/cima na gaveta de apps do Samsung.

## O que foi feito
- Selo de check menor (raio 130 → 115) e encostado na perna direita do M, em vez de pendurado no canto.
- Conjunto M + selo recentralizado pela média entre o centro da caixa e o centro de massa do desenho.
- Símbolo um pouco menor no ícone adaptativo (mais folga para os recortes do Android).
- Regenerados: `icon.png`, ícones adaptativos (primeiro plano e monocromático), `splash-icon.png`, `favicon.png`.

## Problemas encontrados e soluções
- **Ícone parecia descentralizado**: o M é largo e pesado no topo e o selo ficava longe no canto inferior direito, o que deslocava o peso visual. Resolvido encurtando o conjunto e centralizando pelo peso visual, conferido com máscara arredondada.
