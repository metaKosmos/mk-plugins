# Montagem no Figma

Medidas e problemas vistos em handoffs reais. O fluxo F99 dos exemplos é fictício. Antes de escrever no Figma, carregue `figma-use` e `figma-generate-design`; para a spec, `figma-spec`.

## Estrutura

- **Seção do fluxo:** "NN · FNN Nome · jornada e telas".
- **No topo:** jornada à esquerda e spec ao lado.
- **Abaixo:** uma subseção por etapa, nomeada pelo que acontece ("Escolher: ver, filtrar e comparar"), e por último "Estados de sistema".
- **Telas:** 1440x900, com 300 px de respiro entre elas. Medidas que funcionam: primeira tela em y 300, passo de 1740 na horizontal e 1200 entre linhas, até quatro por linha.
- **Área livre:** calcule pelos limites do que já existe na página. Nunca encoste em outro fluxo.

## Jornada

Quadro branco com título, uma frase (onde começa, onde termina, fim alternativo), legenda e raias por papel.

- Legenda fixa: Tela, Decisão, Ação de alguém, Estado, Tela de outro fluxo, Erro, Pendente, Início ou fim, Fim alternativo.
- Medidas: raio 16, título 32 Bold, cartões 260x92 com raio 12, passo de 320, raias alternando `#f6f6f6` e branco, decisão em `#ffe066`, início e fim em `#1a1a1a`.
- Toda decisão tem as duas saídas escritas. Seta não passa por cima de cartão.

## Spec

Bloco nativo: `figma.spec.createOnCanvasAsync`, título "FNN · Nome: fluxo de telas", movido para dentro da seção. Regras gerais e uma tabela por etapa: Nº, Tela, Quando aparece, Leva a. Se `figma.spec` não existir no plano do arquivo, avise e use um quadro de texto.

## Anotações

Nativas, uma por tela, na categoria de documentação do arquivo (procure a que os outros fluxos usam):

```markdown
**02 · Vitrine · primeiro uso** · Fluxo principal

Quando aparece: a loja ainda não tem produto na vitrine.

**Leva a**
- Adicionar produto: 04
- Importar do catálogo: 05

*Aguardando aprovação.*
```

A última linha só sai quando alguém confirmar a aprovação.

## Importação das telas

Use `html_to_figma`, uma chamada por tela, com um HTML de 1440x900 que não dependa de nenhum arquivo externo: CSS dentro da página e imagens embutidas. O resultado tem texto e camadas editáveis. Nunca entregue a captura da tela como imagem.

| O que acontece | O que fazer |
|---|---|
| O limite de ritmo (429) recusa envios em paralelo | Envie um por vez e repita só os que falharam |
| A tela cai solta na página, mesmo com o destino informado | Mova com `appendChild` para a subseção e posicione |
| Mover falha por fonte não carregada | Carregue todas as fontes dos textos da tela, itálico inclusive, e repita |
| Fundo escuro de diálogo entra em 1280x720 | Ajuste para 1440x900 e recentralize o diálogo |
| Anel de progresso (gradiente cônico) some ou sai picotado | Refaça com elipse e `arcData` |
| `mask` do CSS some, e a ponta de uma fila deixa de esmaecer | Tire a máscara e use gradiente no próprio elemento |
| Brilho desfocado sai cortado | Exporte como PNG transparente e ponha como camada irmã, acima do elemento |
| Fundo animado | Entra como uma imagem só. Registre no handoff |

Conteúdo escondido na tela (painel fechado, menu) deve sair do HTML de importação, ou vira camada solta.

## Conferência

1. Por script: quantidade de telas, nomes iguais aos da tabela, uma anotação por tela, nada sobreposto nem fora da seção.
2. Por captura: cada subseção, e de perto toda tela que recebeu correção.
3. Lado a lado com o navegador nas telas com diálogo, brilho, progresso ou fundo animado.
4. Marcação de Ready for dev: só com o ok, na seção e nas subseções.
