# NyxVantore_Designs

Portfólio estático em HTML, CSS e JavaScript puro para a marca **NyxVantore_Designs**.

Slogan: **Design que transmite. Identidade que marca.**

## 1. Como abrir o site

Abra o arquivo `index.html` no navegador.

Você também pode usar uma extensão de servidor local, como Live Server, mas o projeto não depende de build, framework ou instalação de pacotes.

## 2. Como trocar imagens

As imagens ficam em:

```text
assets/img/
```

Os projetos iniciais apontam para:

```text
assets/img/obsidian-awakening.jpg
assets/img/kurobyte-nexus.jpg
assets/img/nyxvantore-brand.jpg
assets/img/dark-social-pack.jpg
assets/img/underground-branding-kit.jpg
```

Para trocar uma imagem, substitua o arquivo mantendo o mesmo nome ou edite o caminho no `data.js`.

Se uma imagem não existir, o site mostra automaticamente um fallback visual estilizado com o nome do projeto.

## 3. Como adicionar projetos pelo data.js

Abra o arquivo `data.js` e adicione um novo objeto dentro do array `projects`:

```js
{
  id: "meu-projeto",
  title: "Meu Projeto",
  category: "Branding",
  shortDescription: "Descrição curta do projeto.",
  fullDescription: "Descrição completa do projeto.",
  mainImage: "assets/img/meu-projeto.jpg",
  images: ["assets/img/meu-projeto.jpg"],
  tags: ["dark", "logo", "streetwear"],
  year: 2026,
  type: "Identidade visual",
  fictional: false,
  link: "https://exemplo.com"
}
```

Use um `id` único, sem espaços e sem acentos.

## 4. Como usar o editor local

No rodapé, clique em **Editor**.

Preencha o formulário e clique em **Salvar projeto**. O projeto aparece automaticamente no portfólio, nos filtros e nos contadores.

Como este é um site estático, o editor salva apenas no navegador local usando `localStorage`. Isso significa que outras pessoas não verão esses projetos quando acessarem o site publicado.

## 5. Como exportar JSON

No editor, clique em **Exportar JSON**.

O campo gerado mostra a lista completa de projetos em JSON. Para publicar esses projetos para todos, copie o JSON exportado e use esse conteúdo como base do array `projects` dentro do `data.js`.

## 6. Como publicar no GitHub Pages

1. Crie um repositório no GitHub.
2. Envie estes arquivos para o repositório:
   - `index.html`
   - `style.css`
   - `script.js`
   - `data.js`
   - `README.md`
   - `assets/img/`
3. No GitHub, abra **Settings**.
4. Entre em **Pages**.
5. Em **Build and deployment**, escolha **Deploy from a branch**.
6. Selecione a branch `main` e a pasta `/root`.
7. Salve e aguarde o link do GitHub Pages ser gerado.

## 7. Onde editar Instagram, WhatsApp e e-mail

Edite os links diretamente no `index.html`, na seção `Contato`:

```html
https://www.instagram.com/nyxvantore_designs/
https://wa.me/5500000000000
mailto:contato@nyxvantoredesigns.com
```

Para o WhatsApp, troque `5500000000000` pelo número desejado com código do país e DDD.
# NYXVANTORE_DESIGNS
