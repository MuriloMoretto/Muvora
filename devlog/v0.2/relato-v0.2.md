# v0.2: Tela de Tarefas

**Data:** 01/12/2026

## Objetivo

Tornar a tela de Tarefas funcional de ponta a ponta, com cadastro, edição, conclusão, exclusão e lembretes por notificação, para validar o ciclo completo no celular antes de avançar para as Datas importantes.

## O que foi feito

- **Lista de tarefas:** pendentes primeiro, depois as concluídas. Cada item mostra título, categoria e prazo, e fica marcado como "atrasada" quando o prazo passou.
- **Concluir:** toque no círculo à esquerda para marcar ou desmarcar.
- **Formulário de criar e editar:** título (obrigatório), descrição, categoria, prazo (data e hora) e antecedência do lembrete (no horário, 15 min, 30 min, 1 h ou 1 dia antes).
- **Excluir:** botão dentro da edição, com confirmação.
- **Lembretes:** ao criar, editar, concluir ou excluir uma tarefa, a notificação é agendada, reagendada ou cancelada. O app avisa quando o lembrete não pôde ser agendado (permissão negada ou horário já passado).
- **Seletor de data e hora:** pacote `@react-native-community/datetimepicker`, que funciona no Expo Go.
- **Painel:** as tarefas pendentes agora mostram o prazo.
- **Tema:** o app passou a usar apenas o tema claro, para evitar telas misturando claro e escuro.
