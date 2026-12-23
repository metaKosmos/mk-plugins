# O pacote do fluxo

## Pasta

| Arquivo | Para quê | Obrigatório |
|---|---|---|
| `index.html` | Lista as telas e abre cada uma | sim |
| `app.html` ou uma página por tela | O protótipo. Cada tela tem endereço próprio (`app.html#07`) | sim |
| `HANDOFF-fluxo.md` | Spec, telas, regras, pendências e checklist | sim |
| `jornada.html` | Fluxograma com raias por papel | sim, menos em fluxo de poucas telas |
| `README.md` | Como abrir e o que tem na pasta | sim |
| `LINEAR-projeto.md` | Rascunho ou lista das issues | não |
| `css/`, `js/`, `assets/` | O que as telas usam, com caminho relativo | conforme o caso |

O zip leva a pasta inteira. Rascunho, captura e script de apoio ficam fora dela.

## HANDOFF-fluxo.md

Nesta ordem:

1. **Topo:** issue do fluxo, telas em HTML, jornada, Figma, repositório, projeto no Linear e data da atualização. O que não existe entra como "falta".
2. **Spec do fluxo:** um parágrafo, onde começa, onde termina, fins alternativos e papéis.
3. **Telas e para onde cada ação leva:** a tabela que alimenta o Figma e o Linear.
4. **Regras:** limites, permissões, textos de erro, teclado e tamanhos de tela.
5. **Comportamento em detalhe:** só o que a tela parada não mostra, como movimento e tempo.
6. **O que já existe e o que ainda não existe** na API, com a fonte.
7. **Decisões em aberto:** uma pergunta por item.
8. **Checklist:** "Pronto" e "Falta", em caixas `- [x]` e `- [ ]`.

### Tabela de telas

O script lê esta tabela. Uma linha por tela, agrupadas por etapa. O exemplo é fictício:

```markdown
| Nº | Nome | O que mostra | Ação e destino | Figma |
|---|---|---|---|---|
| | **Chegar** | | | |
| 01 | F99 · Vitrine · carregando | Blocos no lugar dos produtos | Sozinha: 02 ou 03 | [id](link) |
```

- **Número:** dois dígitos. Variação que nasce depois recebe letra (`12b`), sem renumerar as outras.
- **Nome:** "FNN · tela · variação". É o nome da camada no Figma.
- **Destino:** o número da tela para onde a ação leva.
- **Figma:** vazio até o passo 2 da skill.

Toda variação relevante é uma tela: vazio, carregando, erro, sem permissão, painel aberto, celular quando houver.
