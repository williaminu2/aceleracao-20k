# Palestra "Como Virar um Garoto de Programa" — deck editável

Deck de 50 slides em um único arquivo HTML autossuficiente (fontes, imagens e
QR codes embutidos). Abre direto no navegador ou publicado como artifact.

## Apresentar

| Tecla | Ação |
| --- | --- |
| `↓` `→` `Espaço` `PageDown` | próximo slide |
| `↑` `PageUp` | slide anterior |
| `Home` / `End` | primeiro / último slide |
| `F` | tela cheia |
| `E` | liga e desliga o modo edição |
| `Esc` | sai do modo edição |

## Editar

O botão **Editar** (canto inferior esquerdo, ou a tecla `E`) transforma o deck
numa prancheta. Com ele ligado:

- **Texto** — clique em qualquer título, parágrafo, item de lista, número,
  rótulo, cupom ou rodapé e reescreva. Em listas, `Enter` cria um item novo;
  nos demais blocos, `Enter` quebra a linha.
- **Marca** — editar `PROJETAR / BIM` ou o nome no rodapé de um slide atualiza
  todos os 50 de uma vez.
- **Imagens** — passe o mouse sobre uma tela de sistema e clique em
  *Trocar imagem* para escolher outra do computador.
- **QR codes** — abaixo de cada QR aparece o campo *Link codificado no QR*.
  Digite o link novo e o QR é redesenhado na hora (gerador próprio, nível de
  correção M, versões 1 a 9).
- **Slides** — a régua no canto superior direito de cada slide move (`↑` `↓`),
  duplica (`⧉`), insere um slide novo a partir de 8 modelos (`＋`) e exclui
  (`✕`). A numeração das folhas, o total e as legendas de figura se
  recalculam sozinhos.

## Onde as alterações ficam

Salvam sozinhas no `localStorage` do navegador em que você editou — reabrir a
página traz tudo de volta. Como isso é por navegador, antes de apresentar em
outra máquina use:

- **Exportar** — copia um backup `.json` para a área de transferência (cole em
  um arquivo). Se a área de transferência não estiver disponível, o conteúdo
  aparece em um painel para copiar à mão.
- **Importar** — carrega um `.json` exportado antes.
- **Restaurar** — descarta as edições e volta ao conteúdo original (dois
  cliques para confirmar).

Imagens trocadas viram base64 dentro do backup. Se o navegador avisar que o
armazenamento encheu, exporte o deck e troque as imagens por versões menores.
