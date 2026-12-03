# v0.2.2: Permissão de alarme exato e APK menor

**Data:** 03/12/2026

## Objetivo

Corrigir a entrega dos lembretes no Android e reduzir o tamanho do APK de teste.

## O que foi feito

- **Pedido da permissão "Alarmes e lembretes":** na primeira vez que o usuário agenda um lembrete no Android, o app explica o motivo e abre a tela de configurações para liberar a permissão. A pergunta é feita uma única vez e fica registrada no aparelho (`expo-sqlite/kv-store`). O texto também orienta a escolher "Sem restrições" na bateria do app.
- **Otimização do APK:** `app.config.js` aplica, via `expo-build-properties`, a redução de código e recursos (R8), a compressão das bibliotecas nativas e a desativação dos decodificadores de GIF e WebP, que o app não usa.
- **Só arm64 nos builds de teste:** o perfil `preview` do `eas.json` define `MUVORA_SLIM=1`, que limita o APK à arquitetura `arm64-v8a`. Builds para a Play Store não usam essa restrição.
- **Tema claro no Android:** adicionado o pacote `expo-system-ui`, necessário para o `userInterfaceStyle: "light"` valer no Android.

### Lembrete da madrugada não chegou

**Sintoma:** uma tarefa marcada para 06:05, lembrete "No horário", não gerou notificação. O teste foi no APK, em um Samsung Galaxy A07 com Android 16 (One UI 8.5).

**Causa provável:** o Android 14 ou superior não concede a permissão "Alarmes e lembretes" automaticamente. Sem ela, o horário do lembrete é aproximado, e o celular parado de madrugada pode adiar a entrega. A economia de bateria do fabricante também pode segurar avisos.

**Verificação:** depois de ativar o Muvora em *Configurações → Apps → Acesso especial → Alarmes e lembretes*, os testes seguintes (15 minutos e 21:00) chegaram no horário certo.

**Solução:** o app agora pede essa permissão sozinho (veja acima).

**Observação:** a tarefa de 06:10 do dia seguinte não chegou porque o celular estava desligado por falta de bateria, o que não é falha do app.