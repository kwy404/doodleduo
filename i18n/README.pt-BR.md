<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/banner.svg">
    <img src="../assets/banner-dark.svg" width="100%" alt="doodleduo: Mabel e Otto, dois patinhos de borracha numa banheira atrás de um espelho embaçado">
  </picture>
</p>

<h1 align="center">doodleduo</h1>

<p align="center">Uma lousa infinita para desenhar junto com amigos ao mesmo tempo, de navegador para navegador.<br>
<a href="https://kwy404.github.io/doodleduo/pt/">Site</a> &middot; <a href="https://kwy404.github.io/doodleduo/app/">Abrir o app</a> &middot; Também em: <a href="../README.md">English</a> &middot; <a href="README.es.md">Español</a> &middot; <a href="README.ja.md">日本語</a></p>

Toque em **Convidar amigos** e compartilhe seis palavras, um QR code ou um link (os três levam as mesmas palavras). Seu amigo cola, lê ou abre, e vocês já estão no mesmo quadro sem fim: sem código para digitar de volta e nada para aprovar. Depois desenhem conversando: chat com respostas e reações, chamada de voz com supressão de ruído forte, bolhas de câmera ao lado de cada cursor e compartilhamento de tela. Até 5 pessoas, sem conta e sem servidor nosso no meio. Os quadros ficam salvos no seu navegador.

## O que tem

- Caneta suave que respeita a pressão, marca-texto, borracha, formas, setas e texto.
- Notas adesivas e imagens: cole ou solte uma e ela é comprimida e enviada a todos.
- Cursores ao vivo com cor e nome em cada tela.
- Selecionar, mover, redimensionar e duplicar, com desfazer e refazer por pessoa.
- Edições que se juntam: um CRDT mantém todas as cópias do quadro idênticas.
- Quadros guardados no IndexedDB, exportados em PNG, SVG ou arquivo de quadro.
- Chat com respostas e reações, salvo junto com o quadro.
- Voz com supressão de ruído forte, bolhas de câmera e compartilhamento de tela.
- Mover e dar zoom com dois dedos no celular, e um app instalável que abre offline.
- Quatro idiomas no app e no site: inglês, português, espanhol e japonês.

## Conexão em um passo

1. Quem convida recebe seis palavras (66 bits aleatórios da lista BIP39 em inglês), um QR code e um link de convite com botão Copiar. Os três levam as mesmas palavras e valem uma vez, por dez minutos. O link é assim: `.../app/#join=palavra-palavra-palavra-palavra-palavra-palavra`. As palavras ficam no hash, que o navegador nunca envia a servidor nenhum. Abrir o link entra na hora e o app apaga as palavras da barra de endereço. Colar a frase ou o link em qualquer caixa de palavra distribui uma palavra por caixa.
2. Os dois aparelhos derivam um tópico e uma chave AES-GCM das palavras (PBKDF2 e depois HKDF) e se encontram em vários brokers MQTT públicos ao mesmo tempo. Os brokers só veem um tópico aleatório e dados cifrados. A oferta e a resposta WebRTC viajam lacradas com essa chave.
3. As palavras são a prova. Só um aparelho que as conhece consegue ler a oferta lacrada ou lacrar uma resposta, então um estranho no relay não entra. Não há passo depois disso: o amigo não digita palavras de volta e quem convidou não aprova nada. Os dois lados conectam assim que a resposta chega.

Quem já está num quadro pode convidar a próxima pessoa. A malha apresenta os novatos a todos e repassa por um membro quando duas pessoas não se alcançam direto.

### Os amigos com quem você desenhou voltam sozinhos

Ao terminar a conexão, cada lado guarda um segredo longo e aleatório (132 bits) no próprio navegador, entregue dentro do link criptografado. Na próxima vez que abrirem o mesmo quadro, os amigos lembrados se encontram e reconectam sem novo convite, e os quadros se juntam. Para parar isso, esqueça o amigo nas configurações.

## Converse enquanto desenha

Todos no quadro podem entrar na chamada. Silencie, desligue a câmera, compartilhe a tela e escolha microfone, câmera e alto-falante nas configurações (a troca vale durante a chamada). A supressão de ruído forte usa os filtros do navegador mais o nosso AudioWorklet de DSP; o teste de microfone deixa você se ouvir depois dele.

## Por que todo mundo vê o mesmo quadro

Cada elemento é um mapa de campos, e cada campo é um registrador em que a última escrita vence, marcado com um tempo de Lamport e o id da réplica. Apagar também é um campo, então desfazer é só uma escrita mais nova. Traços de caneta são listas ordenadas de pontos que só o autor acrescenta, então os pedaços podem chegar atrasados ou repetidos e ainda se alinham. Quem entra mais tarde junta o estado completo em partes pequenas e pede as imagens que faltam; imagens levam o SHA-256 como nome e são conferidas na chegada. Os testes rodam milhares de edições concorrentes aleatórias em três réplicas numa rede que perde e reordena mensagens e exigem resultados idênticos.

## No seu idioma

O app e o site vêm em inglês, português, espanhol e japonês. O idioma vem do navegador e pode ser trocado nas configurações (app) ou no menu de idioma (site). As configurações usam controles próprios, amigáveis ao teclado, em vez dos padrões do navegador.

## Limites honestos

- Desenhar junto exige ao menos uma pessoa com o quadro aberto. Nenhum servidor guarda quadros.
- A conexão depende de brokers MQTT públicos que não são nossos. Se nenhum responder, ela falha com uma mensagem clara.
- Algumas redes bloqueiam conexões diretas. O app testa no início se os servidores STUN públicos respondem. Nenhum servidor TURN vem embutido; você pode adicionar o seu nas configurações.
- Os quadros ficam no armazenamento do navegador. Limpar os dados do site apaga tudo, então exporte um arquivo de quadro para guardar uma cópia.
- Quem tiver as palavras durante os dez minutos consegue entrar, então compartilhe só com quem você quer.
- As chamadas são uma malha completa: com cinco pessoas cada aparelho envia voz e câmera quatro vezes, o que pede um bom upload.

## Desenvolvimento

```bash
npm install
npm test          # unit tests: CRDT, pairing, mesh, QR, languages
npm run lint      # ESLint
npm run rules     # house rules: no emoji, no long dashes, no product names
npm run site:build   # build the site in four languages
npm run check:i18n   # all languages, SEO tags, READMEs, SVGs
npm run e2e       # browsers join by link, words and QR code, then draw, chat and call
```

O site e o app são arquivos estáticos em `docs/` com caminhos relativos. Os módulos compartilhados ficam em `src/` e são copiados para `docs/app/core/` com `npm run core`. O site é gerado por `site/build.mjs` a partir de `site/i18n/*.json`. Os estilos usam o [Monsoon](https://kwy404.github.io/monsoon/) e a interface é declarada com o [Voodoo.js](https://kwy404.github.io/Voodoo.js/).

## Licença

[MIT](../LICENSE), feito por [Alexandre Kohler](https://github.com/kwy404).
