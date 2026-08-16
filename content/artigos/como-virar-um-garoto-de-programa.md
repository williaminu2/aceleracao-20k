---
titulo: "Como virar um garoto de programa"
subtitulo: "Passei 10 anos fazendo projeto no Revit e o resto do dia fazendo o que não é projeto. Até descobrir que dava para criar programa para tudo."
autor: "William Alves de Oliveira"
cargo: "Engenheiro Civil · Diretor da Projetar BIM"
data: 2026-08-16
tags: [BIM, Revit, Inteligência Artificial, Claude Code, Automação, Escritório de Engenharia]
tempo_leitura: "7 min"
---

# Como virar um garoto de programa

> Calma. Antes que você feche a aba: **programa aqui é software.**
> Eu comecei a criar programa para tudo dentro do meu escritório. Virei um garoto de programa. E é sobre isso que eu quero conversar com você.

## Conta aí: quantas horas do seu ontem foram embora em tarefa que não é projeto?

Pense no seu dia de ontem. De verdade, pense.

Proposta. Contrato. Agenda. Cobrança. E-mail. Planilha.

Nada disso é engenharia.

Você estudou cinco anos para calcular estrutura, compatibilizar disciplina, resolver detalhe construtivo — e passa metade do expediente montando orçamento no Canva e caçando qual foi a última versão que você mandou para o cliente.

Eu vivi exatamente isso por dez anos. E a saída não foi contratar mais gente. Foi outra.

## Capítulo 1: propostas no Canva

No começo, cada proposta era um arquivo solto. Uma pasta diferente para cada cliente, três versões do mesmo PDF, e eu me perdendo toda vez: qual valor eu mandei? qual escopo ficou valendo? mandei ou não mandei?

Uma noite inteira para montar uma proposta bonita. Horas procurando em vez de projetando.

## Capítulo 2: o Notion e o método

Migrei tudo para o Notion e criei um método. Propostas e contratos organizados num lugar só. Envio muito mais rápido. Processo documentado, do jeito que qualquer pessoa da equipe conseguia seguir.

Foi um salto enorme. Mas era organização — não era o trabalho se fazendo sozinho.

## Capítulo 3: chegou a IA — e o escritório começou a trabalhar sozinho

Canva → Notion → IA.

A virada não foi organizar melhor o trabalho. Foi **fazer o trabalho se fazer.**

E aí começou a brincadeira: eu comecei a criar programa para tudo. Programa para agenda, programa para proposta, programa para contrato, programa para o financeiro. Virei, com todo orgulho, um garoto de programa. rs

## O escritório automatizado: um sistema, oito funções

Hoje a Projetar BIM inteira roda dentro de um sistema que eu mesmo criei — do primeiro contato até o pagamento entrar na conta. Ele se chama **BIM20k+** e tem oito módulos que conversam entre si:

- **Agenda** — lista cada follow-up pendente e me dá o botão que dispara a mensagem direto no WhatsApp do cliente. Nada se perde: tudo vira fila.
- **Comunicação** — o funil inteiro num kanban. Cada card é um cliente, da cadência de contatos ao fechamento. A cadência agenda sozinha o 1º, 2º, 3º e 4º contato.
- **Propostas** — o que me tomava uma noite no Canva sai em minutos, padronizado, com painel de enviado, em negociação, aprovado e reprovado.
- **Contratos** — proposta aceita vira contrato sem redigitar nada. Nome, escopo, valores e prazos migram sozinhos.
- **Financeiro** — receitas, despesas, resultado do período e fluxo anual com projeção, inclusive por projeto. Engenheiro é ótimo em calcular e péssimo em cobrar; o sistema cobra por mim.
- **Projetos** — modelagem, compatibilização e documentação por disciplina, com status, prioridade e prazo, em lista ou kanban. Templates de tarefa criam o checklist inteiro de um projeto novo num clique.
- **Minha página** e **Minha empresa** — a marca, os dados e as configurações da empresa num lugar só.

**Eu não comprei esse sistema. Eu descrevi — e a IA construiu.** Sem contratar programador. Sem mensalidade de software.

## E dentro do Revit?

Essa é a parte que mais choca engenheiro em palestra: o Revit também ganhou um assistente que entende o projeto.

De um lado o Revit, com o modelo, as famílias e os parâmetros. Do outro o Claude, que lê, cria e automatiza. Quatro coisas que hoje já são rotina aqui:

1. **BIM Execution Plan gerado em conversa.** Eu peço: *"crie o BEP deste projeto: usos BIM, LOD por disciplina, entregas por etapa e matriz de responsabilidades"*. O documento que levava dias sai estruturado em minutos. Eu reviso e assino.
2. **Template de comunicação visual padronizado.** Pranchas, carimbos, legendas, estilos de linha, cores e hachuras definidos uma vez e aplicados sempre. O projeto tem a mesma cara do estudo preliminar ao executivo.
3. **Plugins sob medida.** A rotina repetitiva vira botão. Eu descrevo a regra de engenharia, o Claude escreve o código. Errou? Descrevo a correção e pronto.
4. **Famílias e templates criados com a IA.** Famílias paramétricas completas, com os parâmetros que o projeto exige, sem parâmetro esquecido e sem nome errado.

Depois de dez anos fazendo tudo isso na mão, eu tenho que admitir: **sai mais perfeito do que se eu fizesse na mão.**

---

## A frase que sustenta o artigo inteiro

> **Você não precisa saber programar. Precisa saber descrever o que quer.**

Guarde essa frase. O resto aqui é só o passo a passo.

---

## Caminho 1: seus próprios softwares, com o Claude Code

O Claude Code é, na prática, um programador dentro do seu computador. Você conversa, ele programa: escreve, testa e corrige o código. Em português, do seu jeito — descreva como você descreveria a um estagiário. O resultado é um sistema real, que roda no navegador, com a sua marca.

**Passo 1 — Instalar.** Instale o Node.js primeiro (site oficial, botão verde, avançar, avançar, concluir). Depois, no terminal:

```bash
npm install -g @anthropic-ai/claude-code
claude
```

**Passo 2 — Descrever em português.**

> *Crie um sistema web de propostas para meu escritório de engenharia: cadastro de clientes, modelos de proposta com minha marca, envio por link e status de cada negociação.*

Quanto mais específica a descrição, melhor o resultado.

**Passo 3 — Iterar até ficar do seu jeito.** "Deixe o cabeçalho azul escuro." "Adicione parcela de entrada na proposta." "Gere o PDF com o meu logotipo." Cada pedido é uma frase. Cada frase, uma melhoria.

**Passo 4 — Publicar.** Peça ao próprio Claude Code: *"publique este sistema na internet"*. Ele sobe para uma hospedagem e te devolve o link pronto. Você compartilha com a equipe e com os clientes, e o sistema vira rotina do escritório.

Instalar → Descrever → Iterar → Publicar. O escritório automatizado que eu descrevi lá em cima nasceu exatamente assim.

## Caminho 2: o Revit conversando com a IA

Três coisas na sua máquina: o **Revit** que você já usa, o **Claude para Windows** (aplicativo oficial, gratuito para baixar) e um **conector Revit–Claude** — a ponte entre os dois, via MCP/pyRevit.

**Passo 1 — Instalar.** Baixe em `claude.ai/download`, instalação comum de Windows, e entre com a mesma conta que você usa no navegador.

**Passo 2 — Conectar.** Instale o conector no Revit (extensão via pyRevit, uma vez só), ative a conexão no app do Claude e teste com o modelo aberto: *"qual o nome deste projeto?"*. Se responder, conectou.

**Passo 3 — Conversar com o modelo.**

> *Liste todas as famílias de esquadrias deste modelo e aponte as que estão fora do padrão de nomenclatura.*

E ele volta com as 47 famílias, as 6 fora do padrão e a sugestão de renomeação de cada uma.

**Passo 4 — Automatizar de verdade.** "Crie a família de porta com esses parâmetros." "Monte o template do próximo projeto." "Gere o BEP com base neste modelo."

Regra simples: **o que você pediria a um estagiário sênior, você pede ao Claude.**

Configure num fim de semana. Use pelo resto da carreira.

---

## O engenheiro continua sendo você

Descreva. A IA constrói. Você revisa e assina.

Isso não é teoria de palestra. Tudo o que está aqui roda hoje, agora, no meu escritório, enquanto você lê este texto.

Você não precisa de um time de TI, nem de mensalidade de software, nem de esperar o "momento certo". Precisa de uma tarde, uma máquina e a disposição de descrever em português o que hoje te rouba o dia.

Faça isso e, em algumas semanas, você também vai poder dizer — com orgulho, e rindo — que virou um garoto de programa.

---

**Quer continuar essa conversa ao vivo?**
Nos vemos no **Build & Invest Summit — BIS 2026**, dias 20 e 21 de novembro de 2026, no Hotmart Supernova Studio, em Belo Horizonte. Quatro trilhas, dez palestrantes, 280 vagas. Do projeto BIM ao capital que decide: **bis.projetarbim.com**

*William Alves de Oliveira é engenheiro civil, diretor da Projetar BIM e coordenador do MBA Plataforma BIM (Focus). São 10 anos dedicados ao BIM com o Revit, em aeroportos, prédios da Justiça Federal da Bahia, Procuradoria Regional do Trabalho, núcleo de perícias da Polícia Civil, mais de 30 escolas da rede estadual e do sistema S, condomínios verticais e horizontais e dezenas de residências de alto padrão.*
*Instagram: @projetarbim_williamalves*
