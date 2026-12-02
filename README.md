# Parlamenta — Emulador de wikiboxes parlamentares fictícias

**Editor visual multilíngue, 100% estático e offline, para construir composições de parlamentos, senados, assembleias e conselhos inteiramente fictícios.** Visual inspirado nas infoboxes/tabelas da Wikipédia, sem associação com a Fundação Wikimedia.

![Prévia do editor no navegador](docs/screenshot.png)

![Wikibox exportada como PNG 3×, sem serviços externos](docs/wikibox-export.png)

### Documentação / Documentation / Документация / Documentation / Documentación

- 🇧🇷 **Português:** este README
- 🇬🇧 **[English](docs/README.en.md)**
- 🇷🇺 **[Русский](docs/README.ru.md)**
- 🇫🇷 **[Français](docs/README.fr.md)**
- 🇪🇸 **[Español](docs/README.es.md)**

## Começar em 10 segundos

1. Baixe ou clone o repositório.
2. Abra `index.html` com um navegador moderno (Chrome, Firefox, Edge ou Safari).
3. Edite os nomes, siglas, cores, alinhamentos e cadeiras. As alterações aparecem imediatamente na caixa.

**Não precisa instalar Node, Python, npm, bibliotecas, servidor ou banco de dados.** A aplicação não busca dados na internet. Há cinco interfaces completas: Português, English, Русский, Français, Español.

## Publicar gratuitamente no GitHub Pages

1. Crie um repositório no GitHub, por exemplo `parlamenta-fictional-wikibox`, e coloque **todos os arquivos e pastas do projeto na raiz**, preservando `index.html` e `assets/`.
2. Se estiver usando Git na máquina:
   ```bash
   git clone https://github.com/SEU_USUARIO/parlamenta-fictional-wikibox.git
   cd parlamenta-fictional-wikibox
   # Copie os arquivos deste projeto para cá, caso o repositório esteja vazio
   git add .
   git commit -m "Add fictional parliamentary wikibox editor"
   git push -u origin main
   ```
   Alternativamente, no repositório vazio use **Add file → Upload files**, selecione o **conteúdo descompactado** do ZIP e confirme o commit. Não envie o ZIP sem descompactar.
3. No GitHub, abra **Settings → Pages**.
4. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
5. Escolha a branch **main**, pasta **/(root)** e clique em **Save**.
6. Acesse `https://SEU_USUARIO.github.io/parlamenta-fictional-wikibox/` após a publicação aparecer na página de configuração.

Não há necessidade de Actions, tokens, API ou configuração de backend. O arquivo `.nojekyll` já está incluído.

## Funcionalidades

- Partidos, federações, coalizões, blocos, independentes e níveis de agrupamento aninhados; sem limite fixo de elementos no editor. Há mecanismos de proteção contra importações enormes/corrompidas.
- Edição de **nome, sigla, cor (seletor + HEX), cadeiras, tipo, alinhamento, grupo pai**, além de reordenação, expansão/recolhimento, criação e exclusão de subgrupos.
- Alinhamentos: **Governo, Oposição, Independentes, Outros**, com herança opcional da entidade superior.
- Modos: **hierarquia**, **partidos individuais**, **grupos de primeiro nível** e **alinhamentos**.
- Barra proporcional, semicírculo de assentos individuais (até 900 cadeiras) ou ambos. Acima de 900, a barra funciona normalmente.
- **Tema clássico configurável:** fundo `#f8f9fa`, bordas `#a2a9b1`, fonte `88%`, caixa padrão `22em`, cabeçalho `#a2a9b1` (alterável), fundo da barra `#cccccc` e contorno `#aaa`. Largura das barras individuais padrão `100px`, ajustável.
- Contagem hierárquica sem duplicação: **grupos com filhos têm total calculado**; grupos vazios podem possuir cadeiras próprias. Total oficial opcional para mostrar vagas.
- Salvamento automático no `localStorage`, importação/exportação JSON, HTML/CSS independente, PNG e tabela em wikitexto; copiar HTML.
- Responsivo e autossuficiente, com código modular e licença MIT.

## Como modelar um parlamento fictício

**Exemplo A — Assembleia de Aurora (padrão):** Pacto de Aurora (130 cadeiras), Frente de Renovação (94), Bancada Livre (16) = 240. Dentro do Pacto estão Coalizão do Horizonte e Federação Solar, mostrando **bloco → coalizão → federação → partido**.

**Exemplo B — Conselho da República de Nereida:** carregue `examples/nereida.json` em **Importar JSON** para ver outra composição fictícia.

Um **grupo com filhos** não possui contagem manual adicional: suas cadeiras são a soma das entidades-filhas. Ao adicionar o primeiro filho, suas cadeiras próprias são zeradas para evitar duplicação. Entidades sem filhos podem ter cadeiras próprias. A opção **Dentro de** permite mover uma entidade sem formar ciclos na hierarquia.

## Exportações e compatibilidade com Wikipédia

- **JSON:** restaura toda a edição, inclusive idioma e modo visual.
- **HTML:** uma página completa com CSS embutido, pronta para usar em páginas HTML comuns, blogs ou documentação. Não depende de arquivos externos.
- **PNG:** renderização **3×** no próprio navegador usando o **mesmo HTML/CSS da prévia**, embutido em SVG e convertido em Canvas; sem fontes, URLs ou bibliotecas externas. Há renderizador Canvas alternativo quando o navegador bloqueia essa técnica. O tamanho máximo depende dos limites de memória e dimensão do Canvas no navegador; o renderizador alternativo suporta até 400 linhas.
- **Wikitexto:** tabela `wikitable` em sintaxe MediaWiki. É um **ponto de partida**, e não um template oficial da Wikipédia. Gráficos interativos e CSS/HTML arbitrário **não** podem ser inseridos diretamente em artigos da Wikipédia; consulte as políticas e os recursos aceitos na wiki de destino.

## Arquivos

```text
index.html              Interface principal
assets/style.css        Estilos do editor
assets/favicon.svg      Ícone próprio
assets/i18n.js          Todas as traduções (PT, EN, RU, FR, ES)
assets/core.js          Modelo hierárquico, totais, gráficos, HTML da caixa
assets/export.js        Exportações HTML/PNG 3×/JSON/wikitexto
assets/app.js           Interatividade e persistência
examples/nereida.json  Exemplo fictício alternativo
examples/aurora-export.html  Exemplo de HTML exportado com CSS incorporado
docs/wikibox-export.png   Exemplo real da saída PNG 3×
docs/README.*.md        Guias nos outros quatro idiomas
tests/core.test.js      Testes opcionais com Node.js (somente para desenvolver)
.nojekyll               Compatibilidade com GitHub Pages
LICENSE                 MIT
```

**Teste opcional para desenvolvedores:** `node tests/core.test.js`. O uso do site não requer Node. Informações digitadas ficam no seu navegador (`localStorage`); nenhuma informação é enviada a servidores.

## Licença e créditos

Código sob **MIT**. O design é apenas inspirado no estilo visual de infoboxes/tabelas da Wikipédia; não utiliza logotipo, nomes de marca como identidade do projeto ou material textual protegido. Use somente cenários hipotéticos ou ficcionais.

**Powered by Patheon Team**
