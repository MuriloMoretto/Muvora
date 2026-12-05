# Relato v0.4 — Lembretes de verdade

## Objetivo
Fazer a função principal do Muvora (os lembretes) funcionar de forma confiável, inclusive com restrições de bateria do Android, e pedir ao usuário para liberar o app dessas restrições.

## O que foi feito
- **Central de lembretes no Painel** (`ReminderHealthCard`): mostra o estado de Notificações, "Alarmes e lembretes" e Bateria sem restrição, com botão para corrigir cada item.
- **Pedido de isenção de bateria**: na primeira vez que um lembrete é agendado, o app explica e abre a janela do sistema "Permitir que o app seja executado sempre em segundo plano". Se a janela não existir (Expo Go), abre a lista de otimização de bateria.
- **Entrega garantida** (`delivery: 'alarmClock'`): lembretes agendados como alarme do sistema, que o Android não adia. Pode ser desligada no Painel (contrapartida: ícone de alarme na barra de status).
- **Reagendamento ao abrir e ao voltar ao app**: tarefas e datas são reagendadas, recuperando alarmes perdidos (ex.: "Forçar parada") e levando datas anuais ao próximo ano.
- **Tarefas atrasadas** aparecem em vermelho no Painel.
- **Teste de notificação** agora mostra também bateria, alarmes e entrega garantida.
- Permissão `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`; novas dependências `expo-battery` e `expo-intent-launcher`.

## Problemas encontrados e soluções
- **Bateria "Otimizada" fazia o lembrete falhar após reiniciar** → pedido de isenção dentro do app + indicador no Painel.
- **Lembrete que vence com o celular desligado** continua perdido (limitação do Android); fica como ideia para a v0.5 (aviso de "lembretes perdidos").
- **Teste no Expo Go não vale** para bateria e alarmClock: validar no APK.
- **Lembrete antigo disparando depois de editar a tarefa** (tarefa marcada para 13:00, editada para o dia seguinte 6:00; a notificação das 12:45 chegou mesmo assim). Causa: o reagendamento automático ao abrir o app rodava junto com a edição e deixava o lembrete antigo para trás. Solução: todas as operações de agendamento passam por uma fila (uma por vez) e sempre releem o registro do banco antes de cancelar/agendar; a exclusão também usa o id atualizado.
