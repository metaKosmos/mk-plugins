---
name: handoff-de-telas
description: Handoff de um fluxo de telas da mK para o desenvolvimento. Parte das telas em HTML prontas, monta no Figma a seção do fluxo com jornada, spec e telas anotadas, cria o projeto no Linear e as issues pela projeto-issues, atualiza o HANDOFF-fluxo.md, gera o zip e escreve uma mensagem pronta para quem vai receber. Use quando pedirem para "fazer o handoff", "montar o handoff do F99", "levar as telas para o Figma e o Linear", "preparar o pacote para o dev", "gerar o zip do handoff" ou "escrever a mensagem do handoff", mesmo que citem só uma das etapas. Não é para desenhar telas novas nem para implementar no produto.
---

# Handoff de telas (mK)

Entrega um fluxo ao desenvolvimento como um pacote completo: Figma documentado, telas em HTML, projeto no Linear, zip e mensagem. Segue o documento "Processo de handoff de produto mK", que continua sendo a referência para as pessoas. Se ele e esta skill discordarem, vale o documento: avise a diferença.

Leia antes de começar:
- `referencias/pacote.md`: o que a pasta do fluxo precisa ter e o formato do `HANDOFF-fluxo.md`.
- `referencias/figma.md`: medidas, nomes, anotações e problemas conhecidos da importação. Só no passo 2.

O script é `${CLAUDE_PLUGIN_ROOT}/scripts/handoff-telas.mjs`. A camada é `../../camada/`: marca, escrita, time e servidor do Linear vêm dela.

## Regras que não cedem

- **Pedido parcial, entrega parcial.** Quem pede só o zip ou só a mensagem recebe só isso. Rode o passo 1 e pule para o pedido.
- **Só a seção do fluxo.** Nunca crie, mova, renomeie ou apague nada na seção de outro fluxo no Figma. Apague só o que esta execução criou.
- **Aprovação não se presume.** Sem alguém dizer quem aprovou, o design está "aguardando aprovação", e isso aparece nas anotações, na spec e no Linear.
- **Quatro ações pedem um ok próprio:** criar o projeto no Linear, criar as issues, marcar Ready for dev e subir ao repositório. O ok de uma não vale para a outra. Se o pedido já traz a ordem escrita, não pergunte de novo.
- **A mensagem nunca é enviada.** A skill escreve, a pessoa envia.
- **Sem invenção.** Nome, número, prazo, decisão ou aprovação sem fonte vira pendência no handoff.
- **Material de cliente.** Foto, marca, nome ou e-mail real de cliente precisa de aprovação ou troca antes do repositório. Liste e avise.

## O fluxo

### 1. Conferir o pacote

Descubra a pasta do fluxo, o código (`F99`) e o link do arquivo do Figma. O que faltar, procure no `HANDOFF-fluxo.md`, depois pergunte.

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/handoff-telas.mjs" conferir <pasta>
```

- `ERRO`: corrija o que é de documento (nome, tabela, link quebrado). O que é de design, leve a quem pediu.
- `aviso`: leia e decida. Foto e e-mail sempre vão para a lista de pendências.
- Abra as telas no navegador e veja se cada uma abre pelo endereço próprio. O script não vê a tela.

Diga em uma linha o que será feito e o que já está pronto.

### 2. Montar no Figma

Siga `referencias/figma.md`. Em ordem:

1. **Procure a seção do fluxo.** Já existe: complete o que falta, sem duplicar. Não existe: crie numa área livre.
2. **Importe uma tela e confira** antes das outras. Se algo se perder, corrija no HTML de importação, não tela por tela.
3. **Importe as demais**, mova para a subseção da etapa e dê o nome da tabela do handoff.
4. **Anote cada tela:** quando aparece, para onde leva e o estado da aprovação.
5. **Monte jornada e spec** com nós nativos. Se a pasta só tiver o desenho pronto, use o conteúdo dele, não a imagem.
6. **Confira** por contagem (telas, nomes, anotações, sobreposição) e por captura de cada subseção, ao lado do navegador.

Guarde o id de cada tela: ele vai para o handoff.

### 3. Criar no Linear

1. **Confirme o workspace da mK** e procure um projeto do mesmo fluxo, inclusive arquivado. Achou: atualize, não crie outro.
2. **Peça o ok e crie o projeto:** um por fluxo, no time da camada, com um milestone "FNN Nome". Status Planned com design aprovado, Backlog sem aprovação. Sem canal no Slack, sem datas.
3. **Conteúdo do projeto:** o que o fluxo faz em um parágrafo; etapas com o número das telas; fonte de verdade (Figma, HTML, handoff); o que falta antes do desenvolvimento; decisões em aberto; o que ainda não existe na API; regras para toda tela, com a revisão de design antes de ir ao ar.
4. **Issues:** use a skill `projeto-issues`, com o `HANDOFF-fluxo.md` no lugar da Ficha do Projeto. Uma issue por fluxo de quem usa. Cada uma cita as telas com o link do Figma. Pontos não confirmados ficam no texto, como sugestão, e o campo fica vazio.
5. **Leia de volta** projeto, issues e dependências, e confira com o que foi pedido.

### 4. Entregar

1. **Atualize o `HANDOFF-fluxo.md`:** link da seção do Figma, id de cada tela, link do projeto, faixa das issues e checklist. Marque só o que foi conferido.
2. **Gere o zip** depois da última mudança na pasta:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/handoff-telas.mjs" zip <pasta> <destino>/<nome-do-fluxo>-fNN.zip
```

3. **Mostre o zip** a quem pediu, junto com a mensagem do passo 5.

### 5. Escrever a mensagem

Serve para qualquer pessoa que precise receber o pacote: dev, liderança, design ou parceiro. Entregue fora de bloco de código, para os links ficarem clicáveis:

> Oi! O handoff do **[nome do fluxo] ([FNN])** está pronto.
>
> **Figma**, com jornada, spec e [N] telas anotadas:
> [link da seção]
>
> **Linear**, com o projeto e as [N] issues:
> [link do projeto]
>
> **Zip** em anexo, com o protótipo e o handoff. Para navegar, é só extrair e abrir o index.html.

- Tire a linha do que não existe. Nunca deixe colchete sem preencher.
- Só ponha nome depois de "Oi" se a pessoa disser para quem é. Não marque ninguém por conta própria.
- **Não acrescente pendência, decisão ou pedido na mensagem.** Diga isso a quem pediu, fora dela, e ofereça incluir.
- Se o design não foi aprovado, avise quem pediu antes do envio, porque "pronto" pode ser lido como aprovado.
- Para quem é de fora da mK, lembre que Figma e Linear pedem acesso, e que o zip pode ter material de cliente.

### 6. Relatar

Curto, nesta ordem: links do Figma e do projeto, o zip, a mensagem, o que ficou como imagem no Figma, e o que falta com o responsável de cada item. Diga o que não foi conferido.

## Depois do handoff

Preview, revisão de design das telas implementadas e publicação são do processo, não desta skill. Cada ajuste da revisão vira issue no projeto do fluxo.

## Dono

Flávio é o dono do módulo de produto. Mudança nas etapas, no contrato da issue ou no que o pacote precisa ter passa por ele.
