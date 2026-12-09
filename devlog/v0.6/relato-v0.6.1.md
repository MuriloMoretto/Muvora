# Relato v0.6.1: ajustes de identidade e primeira abertura

## Objetivo
Corrigir o cabeçalho ilegível e o ícone ainda descentralizado, e dar mais personalidade ao início do app (abertura animada e saudação com o nome).

## O que foi feito
- **Cabeçalho**: o degradê agora é desenhado com o tamanho real medido do cabeçalho, e há uma cor sólida de fundo como garantia. O texto branco volta a ficar legível em qualquer situação.
- **Ícone do app**: o M agora fica exatamente no centro do ícone, e o selo de check sobra para o canto inferior direito, sem puxar o M. Também regenerados o ícone adaptativo, o monocromático, o favicon e a marca usada no app.
- **Tela de abertura animada**: o M é desenhado traço a traço, o selo de check surge com um pequeno salto, o nome aparece e a tela se dissolve no app. A tela nativa de abertura passou a ser só o fundo liso, o que faz a troca ser contínua.
- **Nome do usuário**: na primeira abertura, uma janela pergunta como chamar o usuário (pode pular). O Painel passa a mostrar, por exemplo, "Boa tarde, Murilo!". O nome pode ser alterado depois em Ajustes.

## Problemas encontrados e soluções
- **Degradê do cabeçalho cortado no Android**: o SVG com tamanho em porcentagem não preenchia o cabeçalho, deixando o texto branco sobre fundo claro. Solução: medir o contêiner (`onLayout`) e dar ao SVG o tamanho em pixels, com cor sólida de reserva.
- **Ícone descentralizado**: o desenho tinha sido centralizado pelo conjunto M + selo. Solução: centralizar pelo M e deixar o selo como acento, conferindo que o conjunto continua dentro da área segura do ícone adaptativo.
- **Troca entre a abertura nativa e a animada**: com o logo estático na tela nativa, o desenho animado "recomeçava" do zero. Solução: tela nativa só com a cor de fundo.
- **Pedido do nome durante a animação**: a janela aparecia por cima da abertura. Solução: ela espera o fim da animação para aparecer.
