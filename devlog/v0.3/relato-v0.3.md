# v0.3: Datas importantes

**Data:** 04/12/2026

## Objetivo

Implementar a segunda função principal do app: cadastrar aniversários e eventos, com repetição anual e lembretes, e mostrar os próximos no Painel.

## O que foi feito

- **Lista de datas:** ordenada pela próxima ocorrência, com a data em destaque, os dias restantes ("Hoje", "Amanhã", "em 12 dias"), a categoria e ícones de repetição anual (🔁) e de lembrete (🔔). Datas únicas que já passaram ficam no fim da lista, esmaecidas.
- **Formulário de criar e editar:** título (obrigatório), data, repetição anual, categoria (com o campo de texto para "Outros"), observações e lembrete.
- **Lembrete:** sem lembrete, no dia, 1 dia, 2 dias ou 1 semana antes. O aviso sempre chega às 9h.
- **Excluir:** botão dentro da edição, com confirmação. O lembrete agendado é cancelado junto.
- **Repetição anual:** o lembrete é agendado para a próxima ocorrência futura. Se o lembrete deste ano já passou (por exemplo, um aniversário hoje às 15h com aviso "No dia"), ele vai para o ano seguinte. Ao abrir o app, os lembretes de todas as datas são reagendados, o que leva os anuais para o ano seguinte depois que disparam.
- **29 de fevereiro:** em anos não bissextos, a data é tratada como 28 de fevereiro.
- **Painel:** os próximos eventos agora mostram quantos dias faltam.
- **Banco de dados:** nova coluna `category_other` em `important_dates`, criada por migração (versão 3 do banco), preservando os dados existentes.
- **Organização do código:** o botão de seleção (`Chip`), o aviso do lembrete (`Notice`) e o rótulo de categoria foram extraídos para serem usados pelas telas de Tarefas e Datas.

## Validação

- A lógica de datas foi testada com 20 casos de borda (virada de ano, 29/02, aniversário no dia, lembrete que cruza o mês) antes de ir para o app.
- A migração do banco foi aplicada em um banco SQLite de teste, partindo do esquema da v0.1, sem perda de dados.

## Limitações conhecidas

- O lembrete de uma data com repetição anual é reagendado para o ano seguinte **quando o app é aberto**. Se o app ficar um ano inteiro sem ser aberto, o lembrete daquele ano seguinte não será agendado.
