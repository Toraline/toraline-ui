# @toraline.tech/ui

[English](https://github.com/Toraline/toraline-ui/blob/main/packages/ui/README.md) | **Português**

Os componentes React estilizados da biblioteca de componentes da Toraline.

| O quê | Importe de | Estado |
|---|---|---|
| As partes que controlam o tema: um provider, um hook e um botão que alterna o tema | `@toraline.tech/ui/theme` | Feito na fase 2 |
| Os componentes | `@toraline.tech/ui` | Feitos a partir da fase 3 (TOR-997). A fase 7 (TOR-1123) deu a eles as variantes, os tamanhos e as props dos mesmos componentes do app Intraweb, e trocou o `Input` por `Field` e `TextInput`. As fases 8 a 10 adicionaram os controles de formulário, os componentes de feedback, os overlays e os componentes de dados. Cada componente tem sua seção abaixo |
| A linha que faz o Tailwind CSS gerar as classes de tudo o que está acima | `@toraline.tech/ui/tailwind.css` | Um arquivo CSS, importado uma vez pelo app |

Os componentes são estilizados com classes do Tailwind CSS 4 que leem os tokens de [`@toraline.tech/tokens`](../tokens/README.pt-BR.md). O pacote não tem CSS próprio para um componente. Por isso o app precisa usar o Tailwind CSS 4.

A aparência padrão é a aparência do app Intraweb, um app da Toraline: as cores, as fontes (Inter para o texto normal, Poppins para títulos e botões), os tamanhos de raio e as sombras dele. Os tokens e as classes do Tailwind têm os nomes que o Intraweb usa. A biblioteca não baixa nenhuma fonte: o app carrega a Inter e a Poppins. O guia 1 de [`docs/guide.pt-BR.md`](../../docs/guide.pt-BR.md) mostra como.

O catálogo está online: https://toraline-ui.vercel.app/ Ele mostra todo componente deste pacote, em todo tema, com a tabela das props dele.

As regras que todo componente segue estão em [Regras que todo componente segue](#regras-que-todo-componente-segue).

Um tema é um conjunto de cores, fontes, tamanhos de canto e sombras. A página seleciona um tema com o atributo `data-theme` em `<html>`. Os temas e os valores deles estão em [`@toraline.tech/tokens`](../tokens/README.pt-BR.md).

## Instalação

O pacote está no npm. O que mudou em cada versão: [CHANGELOG.md](../../CHANGELOG.md).

```bash
npm install @toraline.tech/ui @toraline.tech/tokens
```

- Instale os dois pacotes, na mesma versão. `@toraline.tech/ui` precisa exatamente da sua própria versão de `@toraline.tech/tokens`.
- A biblioteca está na versão `0.x`: props e tokens ainda podem mudar entre versões.
- O app precisa do React 19 (`react` e `react-dom`) e do Tailwind CSS 4 (`tailwindcss`).
- O pacote tem só módulos ES (arquivos lidos com `import`), com arquivos de tipos para TypeScript.

Para testar uma mudança da biblioteca que ainda não foi publicada, um app pode instalar os arquivos de pacote que `make pack` escreve. Os passos estão no começo do guia 1 em [`docs/guide.pt-BR.md`](../../docs/guide.pt-BR.md).

## Como usar o tema em um app Next.js

1. Importe o CSS uma vez, no arquivo CSS global (`app/globals.css`):

   ```css
   @import "tailwindcss";
   @import "@toraline.tech/tokens/css/tailwind.css";
   @import "@toraline.tech/ui/tailwind.css";
   ```

   As 3 linhas são necessárias. A segunda linha faz de cada token uma classe do Tailwind, por exemplo `bg-primary`. A terceira linha diz ao Tailwind para ler os arquivos gerados deste pacote, e assim ele gera o CSS das classes que os componentes usam. O Tailwind não lê a pasta `node_modules` sozinho. Sem a terceira linha os componentes ficam sem estilo.

2. No layout raiz (`app/layout.tsx`), leia o tema salvo no servidor, escreva o tema em `<html>` e entregue o tema ao provider:

   ```tsx
   import { cookies } from "next/headers";
   import type { ReactNode } from "react";
   import { THEME_COOKIE_NAME, resolveTheme } from "@toraline.tech/tokens";
   import { ThemeProvider } from "@toraline.tech/ui/theme";
   import "./globals.css";

   const themes = ["light", "dark"];

   export default async function RootLayout({ children }: { children: ReactNode }) {
     const cookieStore = await cookies();
     const theme = resolveTheme(cookieStore.get(THEME_COOKIE_NAME)?.value, themes);

     return (
       <html lang="en" data-theme={theme}>
         <body>
           <ThemeProvider themes={themes} initialTheme={theme}>
             {children}
           </ThemeProvider>
         </body>
       </html>
     );
   }
   ```

3. Coloque o botão que alterna o tema em qualquer lugar dentro do provider:

   ```tsx
   import { ThemeToggle } from "@toraline.tech/ui/theme";

   export default function Page() {
     return <ThemeToggle />;
   }
   ```

O servidor escreve `data-theme` no HTML que ele envia, e assim a página nunca mostra o tema errado primeiro. Este exemplo que funciona é o app [`apps/playground`](../../apps/playground/README.md).

Ler um cookie no layout raiz faz o Next.js renderizar cada página no momento da requisição (renderização dinâmica). Um app que precisa de páginas geradas uma única vez (renderização estática) não lê o cookie no servidor. Ele coloca o script de `createThemeScript` de `@toraline.tech/tokens` dentro de `<head>` e não dá `initialTheme` ao provider.

## As partes

As três vêm de `@toraline.tech/ui/theme`. Elas são Client Components: rodam no navegador.

### `ThemeProvider`

Guarda o tema atual, escreve o tema em `<html data-theme="...">` e salva a escolha da pessoa no cookie `toraline-theme` por 1 ano.

| Prop | Obrigatória | Significado |
|---|---|---|
| `children` | Sim | O app |
| `themes` | Não | Os nomes dos temas do app, na ordem em que o botão passa por eles. Quando falta: `["light", "dark"]` |
| `defaultTheme` | Não | O tema de uma pessoa que ainda não escolheu. Quando falta: o primeiro de `themes` |
| `initialTheme` | Não | O tema que o servidor já escreveu em `<html>` |
| `cookieName` | Não | O nome do cookie. Quando falta: `"toraline-theme"` |

### `useTheme()`

Retorna `{ theme, themes, setTheme }`. `theme` é o nome do tema atual. `setTheme("dark")` mostra esse tema e salva a escolha. Ele lança um erro para um nome que não está em `themes`. `useTheme` funciona só dentro de `ThemeProvider`.

### `ThemeToggle`

Um botão. Cada vez que é pressionado, ele mostra o próximo tema de `themes`. Depois do último tema ele volta ao primeiro.

- É um `<button type="button">` de verdade, e por isso funciona com as teclas Tab, Enter e Espaço.
- Ele mostra o tema atual como texto: `Theme: dark`.
- Um leitor de tela diz o tema atual e o que acontece ao pressionar: `Theme: dark. Switch to light.` A prop `formatLabel={(theme, nextTheme) => "..."}` muda esse texto. Mantenha nele o texto que o botão mostra (`Theme: dark`): uma pessoa que controla o dispositivo com a voz diz o texto que ela vê.
- `children` substitui o texto que é mostrado, por exemplo por um ícone.
- Ele tem a aparência do Button secundário no tamanho `md`.
- `className` adiciona classes, como descrito em [Estilizar por cima](#estilizar-por-cima). O botão também aceita todas as outras props de `<button>`.

## Os componentes

Todos vêm de `@toraline.tech/ui`. Eles precisam das 3 linhas de CSS do passo 1 acima. A página `/components` de [`apps/playground`](../../apps/playground/README.md) mostra cada um com todas as variantes e todos os estados.

### `Button`

```tsx
import { Plus } from "lucide-react";
import { Button } from "@toraline.tech/ui";

<Button variant="secondary" size="sm" icon={Plus} onClick={addOrder}>
  New order
</Button>
```

| Prop | Valores | Significado |
|---|---|---|
| `variant` | `"primary"` (padrão), `"secondary"`, `"soft"`, `"danger"`, `"ghost"` | A aparência. `primary`: a ação principal. `secondary`: outra ação, com borda. `soft`: uma ação com um fundo discreto na cor da marca. `danger`: uma ação que apaga. `ghost`: uma ação sem fundo e sem borda |
| `size` | `"sm"`, `"md"` (padrão), `"lg"` | O tamanho. O botão tem pelo menos 32 pixels de altura para `sm`, 40 para `md` e 48 para `lg` |
| `icon` | Um componente de ícone | Um ícone mostrado antes do texto. Veja [Ícones](#ícones). Ele é decoração: um leitor de tela pula o ícone |
| `loading` | `true`, `false` (padrão) | `true` enquanto a ação está rodando. O botão mostra um spinner (um pequeno círculo que gira) no lugar do ícone, e pressionar o botão não faz nada |
| `disabled` | O atributo HTML | O botão não pode receber o foco e não pode ser pressionado. Ele fica com metade da opacidade |
| `type` | `"button"` (padrão), `"submit"`, `"reset"` | O atributo HTML. O padrão é `"button"`, e assim um botão dentro de um formulário não envia o formulário por acidente |

- As variantes, os tamanhos, os paddings e a fonte (Poppins, peso 500) são os do Button do app Intraweb. O estado `loading` é da própria biblioteca: o Intraweb não tem esse estado.
- Elemento nativo principal: o `<button>`. Todas as outras props e `ref` vão para ele. `className` também vai para ele. O spinner dentro dele tem `data-slot="spinner"`.
- Teclado: Tab move o foco para ele, Enter e Espaço pressionam o botão.
- Leitor de tela: um botão carregando tem `aria-busy="true"` e `aria-disabled="true"`. Ele mantém o foco do teclado, e assim uma pessoa que pressionou o botão com o teclado não perde o lugar onde estava.
- As listas `buttonVariants` e `buttonSizes` e os tipos `ButtonProps`, `ButtonVariant` e `ButtonSize` são exportados.
- Ele não tem `"use client"`: um Server Component pode renderizar o botão e dar a ele um componente de ícone. Só o `<button>` dele, que bloqueia o pressionar de um botão carregando, roda no navegador. Uma função como `onClick` ainda precisa de um Client Component, como toda função.

### `ButtonLink`

Um link com a aparência de um Button. Use quando pressionar leva a outra página.

```tsx
import Link from "next/link";
import { ButtonLink } from "@toraline.tech/ui";

<ButtonLink linkComponent={Link} href="/orders/new" variant="secondary">
  New order
</ButtonLink>
```

| Prop | Valores | Significado |
|---|---|---|
| `href` | Um endereço | Para onde o link vai. É a prop do componente de link |
| `linkComponent` | Um componente. Quando falta: `"a"` | O componente que renderiza o link. Ele recebe `href`, `className`, `children` e todas as outras props. Um app Next.js dá o `Link` de `next/link`, e assim pressionar o link não carrega a página inteira de novo. A biblioteca não importa o Next.js |
| `variant` | As variantes de Button. `"primary"` é o padrão | A aparência |
| `size` | Os tamanhos de Button. `"md"` é o padrão | O tamanho |
| `icon` | Um componente de ícone | Um ícone mostrado antes do texto. Veja [Ícones](#ícones) |

- Ele tem as mesmas classes de Button: os dois leem as classes de um único arquivo.
- Elemento nativo principal: o `<a>`, ou o componente de link do app. `className`, todas as outras props e `ref` vão para ele. Com `linkComponent={Link}`, o TypeScript aceita as props desse `Link`, por exemplo `prefetch`.
- Teclado: Tab move o foco para ele, Enter segue o link.
- Leitor de tela: ele é lido como um link, não como um botão.
- Ele não tem o estado `disabled` nem o estado `loading`: um link não pode ser desabilitado. Uma página que não deve oferecer o link não renderiza o link.
- O tipo `ButtonLinkProps` é exportado.
- Ele não tem `"use client"`: também renderiza em um Server Component.
- O `ButtonLink` do próprio Intraweb importa `next/link`. Para passar a usar este, o Intraweb adiciona `linkComponent={Link}`, ou mantém um arquivo de 5 linhas que faz isso uma vez: `export const ButtonLink = (props) => <UiButtonLink linkComponent={Link} {...props} />`.

### `IconButton`

Um botão que mostra só um ícone.

```tsx
import { Trash2 } from "lucide-react";
import { IconButton } from "@toraline.tech/ui";

<IconButton icon={Trash2} aria-label="Delete the order" onClick={deleteOrder} />
```

| Prop | Valores | Significado |
|---|---|---|
| `icon` | Um componente de ícone. Obrigatória | O ícone. Veja [Ícones](#ícones) |
| `aria-label` | Texto. Obrigatória | O nome do botão para um leitor de tela. O botão não tem texto visível, e por isso o TypeScript recusa um IconButton sem `aria-label` |
| `variant` | `"ghost"` (padrão), `"secondary"`, `"soft"`, `"primary"` | A aparência. `ghost`: sem fundo e sem borda. `secondary`: uma borda. `soft`: um fundo discreto na cor da marca. `primary`: a ação principal |
| `size` | `"sm"`, `"md"` (padrão), `"lg"` | Um quadrado de 32, 40 ou 48 pixels, com um ícone de 16, 20 ou 24 pixels |
| `disabled` | O atributo HTML | O botão não pode receber o foco e não pode ser pressionado. Ele fica com metade da opacidade |
| `type` | `"button"` (padrão), `"submit"`, `"reset"` | O atributo HTML |
| `dot` | Texto | Mostra um ponto de 8 pixels no canto de cima à direita do ícone que diz que há algo novo, por exemplo `dot="3 unread"` em um sino. O texto é somado ao nome para um leitor de tela: `Notifications, 3 unread`. O ponto tem a cor da marca com um anel na cor da superfície; em um botão `primary` ele tem a cor da superfície, para aparecer sobre a cor da marca. Quando falta: nenhum ponto |

- As variantes, os tamanhos e as cores são os do IconButton do app Intraweb.
- Elemento nativo principal: o `<button>`. `className`, todas as outras props e `ref` vão para ele. Ele não tem `children`.
- Teclado: Tab move o foco para ele, Enter e Espaço pressionam o botão.
- Leitor de tela: ele diz o texto de `aria-label`. O ícone tem `aria-hidden="true"`.
- O ponto (`data-slot="dot"`) tem `aria-hidden="true"`: um leitor de tela diz o nome com o texto de `dot` no lugar dele. Ele funciona com todas as variantes e tamanhos, e tem metade da opacidade em um botão desabilitado.
- As listas `iconButtonVariants` e `iconButtonSizes` e os tipos `IconButtonProps`, `IconButtonVariant` e `IconButtonSize` são exportados.
- Ele não tem `"use client"`: também renderiza em um Server Component.

### `FloatingActionButton`

O botão redondo da ação principal de uma página principal de um app feito primeiro para o celular, por exemplo "+" para adicionar algo. Ele flutua no canto de baixo à direita da janela, acima do `BottomNav` quando há um.

```tsx
import { Plus } from "lucide-react";
import Link from "next/link";
import { FloatingActionButton } from "@toraline.tech/ui";

<FloatingActionButton icon={Plus} aria-label="Add an item" href="/items/new" linkComponent={Link} aboveBottomNav />
```

| Prop | Valores | Significado |
|---|---|---|
| `icon` | Um componente de ícone. Obrigatório | O ícone, de 24 pixels. Veja [Ícones](#ícones). É decoração: um leitor de tela o pula |
| `aria-label` | Texto. Obrigatório | O nome do botão para um leitor de tela. O botão não tem texto visível |
| `href` | Um endereço | Com ele, o botão é um link |
| `onClick` | Uma função | Chamada a cada toque |
| `linkComponent` | Um componente. Padrão `"a"` | O componente que renderiza o link. Um app Next.js dá o `Link` de `next/link` |
| `aboveBottomNav` | `true`, `false` (padrão) | `true`: o botão fica 72 pixels acima da área segura do celular, sobre os 56 pixels do BottomNav. `false`: 16 pixels acima dela |
| `disabled` | O atributo HTML | Só para um botão: ele não pode receber o foco nem ser pressionado, e fica com metade da opacidade |

- Um círculo de 56 pixels na cor da marca (`bg-primary`, `text-inverse`), com a sombra `shadow-lg`, e `shadow-sm` enquanto é pressionado. O anel de foco da biblioteca é redondo.
- Ele é `fixed`, a 16 pixels da borda direita da janela (da borda esquerda numa página da direita para a esquerda), acima da área segura do celular (`env(safe-area-inset-bottom)`).
- Elemento nativo principal: o `<button type="button">`, ou o link com `href`. `className`, todas as outras props e `ref` vão para ele. A parte interna tem `data-slot="icon"`.
- O ponteiro do mouse é uma mão sobre o botão, e o ponteiro de proibido sobre um botão desativado.
- Teclado: Tab move o foco para ele; Enter o pressiona, e Espaço também para um botão.
- O tipo `FloatingActionButtonProps` é exportado. Não tem `"use client"`: um link renderiza num Server Component; um botão com `onClick` precisa de um Client Component em volta.

### Ícones

A biblioteca não tem um conjunto de ícones e não depende de nenhum. Um componente com a prop `icon` recebe um componente React que desenha um ícone como um `<svg>`:

```tsx
import { Plus } from "lucide-react";

<Button icon={Plus}>New order</Button>
```

- O tipo é `IconComponent`, exportado de `@toraline.tech/ui`: um componente que aceita `className` e `aria-hidden`. Todo ícone do pacote `lucide-react`, os ícones que o app Intraweb usa, tem esse formato. Um pequeno componente do app que retorna um `<svg {...props}>` também tem.
- A biblioteca dá ao ícone o tamanho (uma classe como `size-4`, 16 pixels) e `aria-hidden="true"`. O ícone é desenhado com `currentColor`, e por isso tem a cor do texto.
- Dê o componente, não um elemento: `icon={Plus}`, não `icon={<Plus />}`.
- Os ícones que a própria biblioteca desenha (o ícone de erro de Field, a seta de SplitButton) são pequenos elementos `<svg>` dentro dos componentes.

### `Field`

Um campo de um formulário: um label, um controle e, abaixo dele, uma dica ou uma mensagem de erro, todos ligados para um leitor de tela.

```tsx
import { Field, TextInput } from "@toraline.tech/ui";

<Field label="Client name" hint="As it is written on the invoice." error={nameError}>
  <TextInput name="name" />
</Field>
```

| Prop | Valores | Significado |
|---|---|---|
| `label` | Texto ou elementos. Obrigatória | O nome visível do campo, mostrado acima do controle. Um clique nele move o foco para o controle |
| `children` | Um elemento, ou uma função. Obrigatória | O controle: `<TextInput />`, um `<select>` nativo, um `<textarea>`, ou um elemento com o controle dentro dele. Veja "Como um controle é ligado" abaixo |
| `hint` | Texto ou elementos | Um texto curto de ajuda, mostrado abaixo do controle enquanto o campo não tem erro |
| `error` | Texto ou elementos | A mensagem de erro, mostrada abaixo do controle com um ícone, no lugar da dica |
| `optional` | `true`, `false` (padrão) | `true` para um campo que uma pessoa pode deixar vazio. O label então mostra uma marca |
| `optionalText` | Texto. Quando falta: `"(optional)"` | O texto da marca. Um app em outro idioma dá o texto: `optionalText="(opcional)"` |
| `id` | Texto | O id do controle. Quando falta: o id que o controle já tem, ou um que o componente cria |

Como um controle é ligado:

1. Quando o controle é o filho direto, Field dá a ele 3 props: `id`, `aria-describedby` e `aria-invalid`. Todo controle da biblioteca e todo controle nativo aceita essas props. O controle mantém o seu próprio `aria-describedby` (Field acrescenta a ele) e o seu próprio `aria-invalid`. Um componente do app como filho direto (por exemplo um editor) recebe as mesmas 3 props, e passa as props para o controle dele.
2. Quando o controle está dentro de outro elemento, escreva o mesmo id no Field e no controle: `<Field id="amount" label="Amount"><div>R$ <TextInput id="amount" /></div></Field>`. Field procura dentro dos elementos nativos o elemento com esse id, e dá `aria-describedby` e `aria-invalid` a ele. O elemento em volta do controle não recebe nada. Desde a versão 0.3.1; antes dela, o `<div>` também recebia o id, e um clique no label não chegava ao controle.
3. Ou dê uma função. Ela recebe as 3 props: `<Field label="Amount">{(controlProps) => <div>R$ <TextInput {...controlProps} /></div>}</Field>`. Use a função quando o controle não tem id próprio, ou quando ele está dentro de um componente em que Field não consegue procurar.
4. O id da dica é o id do controle seguido de `-hint`, e o id da mensagem de erro é o id seguido de `-error`.

Qual filho é "o controle": um componente, ou um dos elementos nativos `<input>`, `<select>`, `<textarea>`, `<button>`, `<meter>`, `<output>` e `<progress>`. Qualquer outro elemento nativo (`<div>`, `<span>`), um fragmento e um texto são "um elemento em volta do controle". Quando nenhum elemento dentro dele tem o id do Field, nada é ligado: o label então não aponta para nenhum elemento.

- As partes e as aparências delas são as do Field do app Intraweb. O uso do Intraweb, `<Field id="name" label="Nome"><TextInput id="name" /></Field>`, funciona sem mudança. Duas coisas são diferentes: o texto da marca é em inglês, a não ser que o app dê `optionalText`, e Field agora escreve `aria-describedby` e `aria-invalid` no controle, o que as telas do Intraweb escreviam à mão.
- Elemento nativo principal: o `<div>` mais externo. `className`, todas as outras props e `ref` vão para ele. `id` é a exceção: é o id do controle. As partes internas têm o atributo `data-slot` com os valores `label`, `optional`, `hint`, `error` e `error-icon`.
- Leitor de tela: o label é um `<label>` ligado ao controle com `for` e `id`. A dica ou a mensagem de erro que está sendo mostrada é lida junto com o controle. Com um erro o controle tem `aria-invalid="true"`.
- A dica e a marca têm a cor `text-tertiary`. Em um card (`bg-surface`) o contraste dela é 4.97 (tema claro) e 5.18 (tema escuro). No fundo da página (`bg-page`) do tema claro ele é 4.48, abaixo do limite de 4.5: um valor do Intraweb, registrado em [`docs/decisions.md`](../../docs/decisions.md).
- Os tipos `FieldProps` e `FieldControlProps` são exportados.
- Ele não tem `"use client"`: também renderiza em um Server Component. Uma função como `children` é então escrita também em um Server Component.

### `TextInput`

Um campo de texto: uma linha de texto. Ele não tem label próprio: coloque o campo dentro de [`Field`](#field).

```tsx
import { Search } from "lucide-react";
import { Field, TextInput } from "@toraline.tech/ui";

<Field label="Client name" error={nameError}>
  <TextInput name="name" />
</Field>

<TextInput aria-label="Search an order" type="search" icon={Search} size="sm" />
```

| Prop | Valores | Significado |
|---|---|---|
| `size` | `"md"` (padrão), `"sm"` | `md`: 48 pixels de altura com texto de 16 pixels em uma tela pequena, e 40 pixels com texto de 14 pixels a partir do breakpoint `lg` do Tailwind CSS (uma tela com 1024 pixels de largura ou mais). `sm`: 32 pixels, para uma tabela ou uma linha de filtros. Ela substitui o atributo HTML `size` |
| `icon` | Um componente de ícone | Um ícone mostrado dentro do campo, à esquerda. Veja [Ícones](#ícones) |
| `type` | `"text"` (padrão), e todos os outros tipos de `<input>` | O atributo HTML |
| `aria-invalid` | `true` | O campo tem a borda vermelha de um campo que não é válido. Field define esse atributo quando tem um erro |
| `disabled` | O atributo HTML | O campo não pode receber o foco e não pode ser alterado. Ele tem um fundo discreto e um texto discreto |

- Os tamanhos e as aparências são os do `TextInput` do app Intraweb. A aparência do foco é a do Intraweb: a borda na cor do foco e um anel de 3 pixels, sem outline. Um celular aumenta a página quando um campo com texto menor que 16 pixels recebe o foco, e é por isso que `md` tem texto de 16 pixels em uma tela pequena.
- Elemento nativo principal: o `<input>`. `className`, todas as outras props (`name`, `value`, `defaultValue`, `onChange`, `placeholder`, `required`, `readOnly`) e `ref` vão para ele. Com um ícone, o `<input>` fica dentro de um `<div data-slot="wrapper">` com a largura do seu contêiner, e `className` continua indo para o `<input>`, como no Intraweb. Uma classe de largura do app (`w-24`, `w-auto`) substitui a largura total do `<input>`.
- Leitor de tela: dentro de Field, o label, a dica e a mensagem de erro são ligados a ele. Sozinho, ele precisa de `aria-label`.
- Um campo somente leitura (`readOnly`) não tem aparência própria.
- A lista `controlSizes` e os tipos `TextInputProps` e `ControlSize` são exportados. Todo controle de formulário da biblioteca tem esses tamanhos.
- Ele não tem `"use client"`: também renderiza em um Server Component. Com `onChange`, o arquivo do app que dá a função é um Client Component.

### `Toggle`

Um interruptor: um controle que está ligado ou desligado. Ele não é o `ThemeToggle`, o botão que muda o tema.

```tsx
import { Toggle } from "@toraline.tech/ui";

<Toggle label="Send e-mails" checked={sendEmails} onChange={(event) => setSendEmails(event.target.checked)} />
```

| Prop | Valores | Significado |
|---|---|---|
| `label` | Texto ou elementos | O nome visível do interruptor, mostrado ao lado dele. Ele diz o que o interruptor controla e não muda com o estado. Um interruptor sem `label` precisa de `aria-label` |
| `checked` e `onChange` | O atributo HTML e o evento do React | O app guarda o estado: `checked` é `true` quando o interruptor está ligado |
| `defaultChecked` | `true`, `false` | O estado em que o interruptor começa, quando o app não guarda o estado |
| `disabled` | O atributo HTML | O interruptor não pode receber o foco e não pode ser alterado. O trilho fica com metade da opacidade |

- Elemento nativo principal: um `<input type="checkbox" role="switch">`. Todas as outras props (`name`, `value`, `id`) e `ref` vão para ele.
- `className` vai para o elemento mais externo, um `<label>` que contém o interruptor e o texto dele. As partes internas têm o atributo `data-slot` com os valores `input`, `track`, `thumb`, `check` e `label`. O interruptor tem 36 pixels de largura e 20 pixels de altura, a altura do checkbox do app Intraweb, e o label dele tem o tamanho de texto pequeno.
- Teclado: Tab move o foco para ele, Espaço muda o estado. Um clique no label também muda o estado.
- Leitor de tela: o papel `switch` com o estado do checkbox, lido como "on" ou "off".
- Uma pessoa que não consegue ver cores ainda vê o estado: o círculo fica à esquerda quando desligado, e à direita com uma marca de seleção quando ligado.
- Ele não tem `"use client"`: também renderiza em um Server Component. Com `onChange`, o arquivo do app que dá a função é um Client Component.

### `TabNav`

Abas em que cada aba é um link para uma rota do app. Use para ir de uma página a outra. Para mudar o conteúdo dentro de uma página, use [`Tabs`](#tabs).

```tsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TabNav } from "@toraline.tech/ui";

const items = [
  { href: "/sales", label: "Overview", exact: true },
  { href: "/sales/orders", label: "Orders" },
  { href: "/sales/clients", label: "Clients" },
];

export function SalesTabs() {
  return <TabNav items={items} currentPath={usePathname()} linkComponent={Link} aria-label="Sales" />;
}
```

| Prop | Valores | Significado |
|---|---|---|
| `items` | Uma lista de `{ href, label, exact }`. Obrigatória | As abas, na ordem em que são mostradas. `href` é o endereço da rota. `label` é o texto. `exact` é opcional, veja abaixo |
| `currentPath` | Texto. Obrigatória | O caminho da página em que a pessoa está, por exemplo `"/sales/orders/12"`. Um app Next.js dá o resultado de `usePathname()` |
| `aria-label` | Texto. Obrigatória | O nome do grupo de abas para um leitor de tela |
| `variant` | `"primary"` (padrão), `"secondary"` | A aparência. `primary`: uma linha de abas com um traço abaixo dela, e um traço na cor da marca abaixo da aba atual. `secondary`: a aparência segmentada, em que a aba atual é uma peça branca elevada |
| `linkComponent` | Um componente. Quando falta: `"a"` | O componente que renderiza cada link. Ele recebe `href`, `className`, `aria-current` e `children`. Um app Next.js dá o `Link` de `next/link` |

- Qual aba é a atual: a aba cujo `href` é `currentPath`, ou o começo dele seguido de `/`. Assim a aba `/sales/orders` é a atual em `/sales/orders/12`. Uma aba com `exact: true` é a atual só na sua própria rota; dê essa opção a uma primeira aba cuja rota é o começo das outras (`/sales`).
- As duas aparências e as classes delas são as do `TabNav` do app Intraweb. O `TabNav` do Intraweb lê o caminho sozinho com `usePathname` do Next.js. A biblioteca não importa o Next.js, e por isso o app dá `currentPath` e `linkComponent`, e o nome é `aria-label` (Intraweb: `label`).
- Elemento nativo principal: o `<nav>`. `className`, todas as outras props e `ref` vão para ele. Cada link tem `data-slot="link"`. Sem nenhum item, o componente não renderiza nada.
- Teclado: Tab passa pelos links, Enter segue um deles.
- Leitor de tela: uma região de navegação com links. O link da página atual tem `aria-current="page"`. As abas não têm os papéis `tablist` e `tab`: esses são para abas que mudam o conteúdo dentro de uma página.
- Muitas abas: `primary` rola para os lados em uma tela estreita, com a borda direita esmaecida, e passa para uma segunda linha a partir do breakpoint `md` do Tailwind CSS (768 pixels). `secondary` rola para os lados.
- A lista `tabNavVariants` e os tipos `TabNavProps`, `TabNavItem` e `TabNavVariant` são exportados.
- Ele não tem `"use client"`. O arquivo do app que chama `usePathname()` é um Client Component.

### `Tabs`

Uma linha de abas que muda o conteúdo dentro de uma página. Ela tem a aparência segmentada: a aba selecionada é uma peça branca elevada. Para ir de uma página a outra, use [`TabNav`](#tabnav).

```tsx
import { Tabs } from "@toraline.tech/ui";

// Uncontrolled: the component holds the state and shows the content.
<Tabs
  aria-label="Orders by kind"
  defaultValue="open"
  tabs={[
    { id: "all", label: "All", content: <AllOrders /> },
    { id: "open", label: "Open", content: <OpenOrders /> },
  ]}
/>

// Controlled: the app holds the state, and here it also shows the content.
<Tabs
  aria-label="Mode of the editor"
  value={mode}
  onChange={setMode}
  tabs={[
    { id: "write", label: "Write" },
    { id: "preview", label: "Preview" },
  ]}
/>
```

| Prop | Valores | Significado |
|---|---|---|
| `tabs` | Uma lista de `{ id, label, content }`. Obrigatória | As abas, na ordem em que são mostradas. `id` é um nome que nenhuma outra aba tem. `label` é o texto da aba. `content` é opcional: o que o componente mostra abaixo da linha de abas enquanto a aba está selecionada |
| `value` e `onChange` | O `id` de uma aba, e uma função que recebe um `id` | Controlado: o app guarda o estado |
| `defaultValue` | O `id` de uma aba | Não controlado: o componente guarda o estado, e essa aba está selecionada no começo. Quando falta: a primeira aba |
| `aria-label` ou `aria-labelledby` | Texto, ou o id de um elemento | O nome da linha de abas para um leitor de tela |

- A aparência é a do `SegmentedTabs` do app Intraweb. Para passar dele para este: `label` vira `aria-label`, `items` vira `tabs`, e a `key` de um item vira `id`. `value` e `onChange` mantêm os nomes.
- Quando os `id`s são escritos como textos fixos (`as const`), o TypeScript conhece esses valores: `onChange` recebe `"write" | "preview"`, não um texto qualquer.
- Elemento nativo principal: o `<div>` mais externo. `className`, todas as outras props e `ref` vão para ele. As partes internas têm o atributo `data-slot` com os valores `list`, `tab` e `panel`.
- Teclado: Tab move o foco para a aba selecionada, e Tab de novo move o foco para o conteúdo. As setas para a esquerda e para a direita vão para a aba anterior ou a seguinte e selecionam essa aba; depois da última aba vem a primeira. Home seleciona a primeira aba, End a última.
- Leitor de tela: a linha de abas tem o papel `tablist`, cada aba o papel `tab`, e o conteúdo o papel `tabpanel`. A aba selecionada tem `aria-selected="true"`, as outras `"false"`. O conteúdo recebe o nome da aba selecionada.
- Só o conteúdo da aba selecionada está na página. Uma aba selecionada sem `content` não tem `tabpanel`.
- Muitas abas: a linha de abas rola para os lados quando é mais larga que o seu contêiner.
- Os tipos `TabsProps` e `TabItem` são exportados.
- É um Client Component, porque guarda estado.

### `BreadCrumbs`

Breadcrumbs são o caminho da primeira página do app até a página atual, como uma linha de links.

```tsx
import { BreadCrumbs } from "@toraline.tech/ui";

<BreadCrumbs
  crumbs={[
    { label: "Clients", href: "/clients" },
    { label: "Fernando Dias", href: "/clients/12" },
  ]}
/>
```

| Prop | Valores | Significado |
|---|---|---|
| `crumbs` | Uma lista de `{ label, href }` | Os passos do caminho, em ordem. O último passo é a página atual: ele é mostrado como texto na cor principal de texto, e o `href` dele não é usado. Um passo sem `href` também é texto |
| `linkComponent` | Um componente. Quando falta: `"a"` | O componente que renderiza cada link. Ele recebe `href`, `className` e `children`. Um app Next.js dá o `Link` de `next/link`, e assim pressionar o link não carrega a página inteira de novo |
| `aria-label` | Texto. Quando falta: `"Breadcrumb"` | O nome da região para um leitor de tela |

- Elemento nativo principal: o `<nav>`. `className`, todas as outras props e `ref` vão para ele. As partes internas têm o atributo `data-slot` com os valores `list`, `item`, `link`, `text`, `separator` e `current`.
- Teclado: Tab passa pelos links. A página atual não é um link e não recebe o foco.
- Leitor de tela: uma região de navegação com uma lista ordenada. A página atual tem `aria-current="page"`. A `/` entre os passos tem `aria-hidden="true"`, e por isso não é lida.
- Ele não tem `"use client"`: também renderiza em um Server Component.

### `SplitButton`

Um botão principal para a ação principal e, ao lado dele, um botão pequeno que abre um menu com mais ações.

```tsx
"use client";
import { SplitButton } from "@toraline.tech/ui";

<SplitButton
  onClick={downloadAll}
  menuPlacement="top"
  items={[
    { label: "Download the invoice", onSelect: downloadInvoice },
    { label: "Send by e-mail", onSelect: sendByEmail },
  ]}
>
  Download all
</SplitButton>
```

| Prop | Valores | Significado |
|---|---|---|
| `children` | Texto ou elementos | O texto do botão principal |
| `onClick` | Uma função | A ação principal |
| `items` | Uma lista de `{ label, onSelect, icon }` | As ações do menu. `onSelect` é chamada quando uma pessoa escolhe a ação. `icon` é opcional e é mostrado antes do texto |
| `menuPlacement` | `"bottom"` (padrão), `"top"` | Onde o menu abre: abaixo dos botões, ou acima deles (para cima) |
| `menuLabel` | Texto. Quando falta: `"More options"` | O nome que um leitor de tela diz para o botão que abre o menu, e para o menu |
| `disabled` | O atributo HTML | Desabilita os dois botões. Eles ficam com metade da opacidade |

- Os dois botões têm a aparência do Button primário no tamanho `md`: 40 pixels de altura. O menu tem a aparência do menu de ações do app Intraweb.
- Elemento nativo principal: o `<button>` principal. Todas as outras props e `ref` vão para ele.
- `className` vai para o elemento mais externo, um `<div>` que contém os dois botões e o menu. As partes internas têm o atributo `data-slot` com os valores `main`, `trigger`, `arrow`, `menu`, `item` e `item-icon`.
- Teclado, no botão que abre o menu: Enter, Espaço e a seta para baixo abrem o menu com o foco na primeira ação. A seta para cima abre o menu com o foco na última ação.
- Teclado, no menu: as setas para cima e para baixo vão de uma ação a outra, e dão a volta. Home vai para a primeira ação, End para a última. Uma letra vai para a próxima ação que começa com ela. Enter e Espaço escolhem a ação, fecham o menu e devolvem o foco ao botão que abriu o menu. Escape fecha o menu e devolve o foco. Tab fecha o menu e move o foco para o próximo elemento da página.
- Pressionar fora do componente também fecha o menu.
- Leitor de tela: o botão que abre o menu tem `aria-haspopup="menu"` e `aria-expanded` (`"true"` enquanto o menu está aberto). O menu tem o papel `menu`, e cada ação o papel `menuitem`.
- O menu fica acima do conteúdo da página e não empurra o conteúdo para baixo. Limite: o menu não muda de lugar sozinho quando não há espaço no lado escolhido. O app escolhe o lado com `menuPlacement`.
- A lista `splitButtonMenuPlacements` e os tipos `SplitButtonProps`, `SplitButtonItem` e `SplitButtonMenuPlacement` são exportados.
- É um Client Component, porque guarda estado. As ações são funções, e por isso o arquivo do app que usa o componente também é um Client Component.

### `Steps`

As etapas de uma tarefa que tem algumas páginas: as anteriores, a que está aberta e as próximas. É só para ler.

```tsx
import { Steps } from "@toraline.tech/ui";

<Steps labels={["Cart", "Address", "Payment", "Review"]} currentStep={2} aria-label="Steps of the order" />
```

| Prop | Valores | Significado |
|---|---|---|
| `labels` | Uma lista de textos | Os nomes das etapas, na ordem. Feito para 2 a 5 nomes curtos |
| `currentStep` | Um número | O número da etapa aberta. A primeira etapa é 1. Um a mais que a última etapa mostra todas como feitas |
| `aria-label` | Texto | O nome da lista para um leitor de tela. Obrigatório |

- Cada etapa tem uma linha de 4 pixels com pontas redondas, e o nome 8 pixels abaixo dela. A linha tem a cor primária na etapa aberta e nas anteriores, e a cor da borda padrão nas próximas. O nome da etapa aberta é seminegrito.
- As colunas têm a mesma largura, com 8 pixels entre elas. Quando uma palavra não cabe, a coluna dela fica mais larga e as outras mais estreitas. Nenhuma palavra é cortada.
- Nenhuma etapa é um link ou um botão, e nada recebe o foco. O app tem os seus próprios botões para voltar e avançar.
- Leitor de tela: uma lista ordenada com o seu nome. A etapa aberta tem `aria-current="step"`.
- Elemento nativo principal: o `<ol>`. `className`, todas as outras props e `ref` vão para ele. As partes internas têm `data-slot`: `step`, `line`.
- O tipo `StepsProps` é exportado. Ele não tem `"use client"`.

## Estilizar por cima

Todo componente aceita `className`. As classes vão no elemento mais externo do componente, depois das classes da biblioteca.

1. **Uma classe do Tailwind do app substitui a classe da biblioteca que define a mesma propriedade CSS.** Exemplo: `<Button className="rounded-full">` tem `rounded-full` e não tem mais a `rounded-md` da biblioteca. A biblioteca `tailwind-merge` faz isso, dentro de todo componente. Funciona para uma classe de token contra uma classe de token (`bg-surface` substitui `bg-primary`), e para uma classe padrão do Tailwind contra uma classe de token (`bg-red-500` substitui `bg-primary`). Uma classe substitui só uma classe da mesma propriedade CSS: `text-brand` (uma cor de texto) não remove `text-sm` (um tamanho de fonte), `border-brand` (uma cor de borda) não remove `border` (uma largura de borda), e `bg-promo` não remove a cor do texto.
2. **Uma classe substitui só uma classe com a mesma variante do Tailwind.** Uma variante do Tailwind é a parte de uma classe do Tailwind antes do `:`, que diz quando a classe se aplica. Ela não é uma variante de um componente. `bg-red-500` substitui `bg-primary`. Ela não substitui `hover:bg-primary-hover` nem `disabled:bg-subtle`. Para mudar a aparência de um estado, dê uma classe com a variante do Tailwind desse estado: `hover:bg-red-600`, `disabled:bg-red-200`.
3. **O CSS do app que não está em nenhuma cascade layer também vence.** Uma cascade layer é um grupo nomeado de regras CSS com uma prioridade fixa. As classes do Tailwind estão na layer `utilities`, e o CSS fora de qualquer layer tem prioridade maior que todas as layers. Uma classe do app que está dentro de `@layer components` ou de `@layer base` não vence.
4. **Uma parte interna** de um componente tem o atributo `data-slot`, por exemplo `data-slot="label"` no `<label>` de Field. Um app pode selecionar essa parte no seu próprio CSS: `.search [data-slot="label"] { text-transform: uppercase; }`.

## Regras que todo componente segue

Estas regras foram decididas em TOR-1009, e as regras sobre estilos em TOR-1205. Os motivos estão em [`docs/decisions.md`](../../docs/decisions.md). A pasta [`src/template/`](src/template/README.md) é um pequeno componente que segue todas elas: copie a pasta para começar um novo componente.

### Arquivos

| Arquivo | Conteúdo |
|---|---|
| `src/<name>/<Name>.tsx` | O componente |
| `src/<name>/<Name>.test.tsx` | Os testes dele |
| `src/<name>/index.ts` | O que a pasta exporta |
| `src/index.ts` | Exporta o componente e os tipos dele de `@toraline.tech/ui` |

### Variantes, tamanhos e estados

Uma variante é uma das aparências de um componente, por exemplo `primary` ou `danger`.

Os tamanhos têm os nomes e as alturas do Intraweb. Um botão (Button, ButtonLink, IconButton) é `sm`, `md` ou `lg`: 32, 40 ou 48 pixels de altura. Um controle de formulário (TextInput) é `md` ou `sm`, da lista `controlSizes`: `md` tem 48 pixels em uma tela pequena e 40 pixels a partir do breakpoint `lg`, e `sm` tem 32 pixels. O padrão é `md`. Um componente que fica ao lado de um botão tem a altura de um tamanho de botão: os dois botões de SplitButton e o ThemeToggle têm 40 pixels de altura.

1. As variantes são uma lista no arquivo do componente, e o tipo vem da lista: `export const buttonVariants = ["primary", "secondary"] as const`. Os tamanhos funcionam do mesmo jeito (`buttonSizes`). As listas são exportadas, e assim um teste ou um catálogo pode mostrar todos os valores. Quando o arquivo do componente começa com `"use client"`, as listas ficam em um segundo arquivo sem `"use client"`, `src/<name>/<name>-options.ts`. O Next.js não deixa um Server Component ler um valor que um arquivo com `"use client"` exporta; ele só pode renderizar os componentes desse arquivo.
2. As classes de cada variante e de cada tamanho são um objeto no arquivo do componente, com um texto de classes do Tailwind para cada valor: `const variantClass: Record<ButtonVariant, string> = { primary: "bg-primary text-inverse", ... }`. O tipo faz o build falhar quando um valor não tem classes. Os objetos não são exportados.
3. O componente também escreve a variante e o tamanho no seu elemento como os atributos `data-variant` e `data-size`, e assim um teste ou o CSS de um app pode selecionar esses valores.
4. Um estado (desabilitado, carregando, erro, selecionado, atual, ligado, aberto) é escrito uma vez, como o atributo HTML ou ARIA que um leitor de tela lê: `disabled`, `aria-busy`, `aria-invalid`, `aria-selected`, `aria-current`, `checked`, `aria-expanded`. Atributos ARIA são atributos HTML que descrevem um elemento para um leitor de tela. A classe do estado tem a variante do Tailwind que seleciona o mesmo atributo: `disabled:opacity-50`, `aria-invalid:border-invalid`, `aria-selected:bg-surface`, `aria-[current=page]:text-brand`, `peer-checked:bg-primary`. A aparência e o que um leitor de tela diz não podem ser diferentes, porque os dois vêm de um único atributo. O componente não escolhe as classes de um estado no código dele. Uma exceção: um Button carregando deixa de fora a classe do ponteiro sobre ele (`hover:`), para que uma cor que o app deu continue enquanto ele carrega.

### Props

1. O tipo das props é formado pelas props do elemento HTML nativo mais as props próprias do componente: `ComponentProps<"button"> & { variant?: ButtonVariant }`. Cada prop própria tem um comentário curto.
2. Uma prop tem o nome que o HTML ou o React já usa, quando existe um: `disabled`, `checked`, `href`, `onChange`.
3. Um ícone é a prop `icon`, do tipo `IconComponent` (`src/shared/icon.ts`): um componente que o app dá, nunca um elemento e nunca um conjunto de ícones da biblioteca. Veja [Ícones](#ícones).
4. `className` é juntada depois das classes da biblioteca com o helper `classNames(baseClass, sizeClass[size], variantClass[variant], className)` de `src/shared/class-names.ts`, e vai no elemento mais externo. Uma exceção: a `className` de TextInput vai para o `<input>` dele, também quando um ícone coloca o `<input>` dentro de um wrapper. O helper remove uma classe da biblioteca quando uma classe posterior define a mesma propriedade CSS.
   - A largura de um controle de formulário é um exemplo. TextInput, DecimalInput, Select e Textarea têm a largura do contêiner deles (`w-full`). Uma classe de largura do app vence: `<Select className="w-24" />` tem 96 pixels de largura, e `<TextInput className="w-auto" />` tem a largura que o navegador dá a um campo sem largura. Para manter a largura total, não dê nenhuma classe de largura. Isso é diferente do Intraweb antes da biblioteca, de propósito: lá a largura total do controle sempre vencia, e uma classe de largura não fazia nada (o Intraweb escrevia `w-auto!` para uma classe vencer). Um app que sai dos componentes próprios do Intraweb remove as classes de largura que não faziam nada, ou os campos mudam de largura. A decisão: entrada do TOR-1223 de [`docs/decisions.md`](../../docs/decisions.md), item 12.
5. Todas as outras props vão para o elemento nativo principal: o `<button>`, o `<input>`. A seção do componente neste arquivo diz qual é esse elemento.
6. `ref` é uma prop normal, como o React 19 permite, e aponta para o elemento nativo principal. Nenhum componente usa `forwardRef`.
7. Um import relativo escreve o nome do arquivo com `.js`: `import { classNames } from "../shared/class-names.js"`, `export { Button } from "./button/index.js"`. Os arquivos de tipos gerados mantêm o import como foi escrito, e o TypeScript em um app que usa as regras de módulos do Node precisa do nome completo do arquivo. `make check` falha quando um arquivo de tipos gerado tem um import relativo sem `.js`.
8. Um arquivo começa com `"use client"` só quando o componente usa estado do React, um efeito, ou um manipulador de evento próprio. `"use client"` diz ao Next.js que o arquivo roda no navegador. Um componente sem essa linha também pode renderizar em um Server Component. Um componente que tem a prop `icon` não pode ter `"use client"`: o Next.js não deixa um Server Component dar um componente de ícone a um Client Component. Quando um componente desses precisa de código que roda no navegador, esse código é um segundo arquivo com `"use client"`, como `src/button/ButtonElement.tsx`.
9. Um componente que renderiza um link (ButtonLink, TabNav, BreadCrumbs) tem a prop `linkComponent`, com o padrão `"a"`. A biblioteca nunca importa o Next.js.
10. Um controle de formulário é ligado ao label, à dica e à mensagem de erro dele por [`Field`](#field), que dá a ele `id`, `aria-describedby` e `aria-invalid`. Um controle só precisa passar essas props para o elemento nativo dele. A caixa dele tem as classes de `controlClassNames` (`src/shared/control.ts`).

### Comportamento e acessibilidade

1. Um componente usa o elemento HTML nativo que já tem o comportamento: `<button>`, `<input>`, `<label>`, `<a>`, `<nav>`. O navegador então dá o suporte ao teclado e ao leitor de tela.
2. O comportamento que o HTML não tem (teclas de seta entre abas, um menu) é escrito à mão no componente, seguindo o padrão do WAI-ARIA Authoring Practices Guide (https://www.w3.org/WAI/ARIA/apg/patterns/). O pacote não usa nenhuma biblioteca de primitivos. Uma biblioteca de primitivos é um conjunto de componentes com comportamento e sem estilos, por exemplo Base UI, Radix ou React Aria.
3. Quando um componente futuro precisar de um comportamento difícil de escrever corretamente (um diálogo que mantém o foco dentro dele, um select, um combobox, um tooltip ou um menu que precisa mudar de lugar para continuar na tela), a biblioteca a usar é a Base UI (`@base-ui/react`). Os overlays da fase 9 (diálogo, painel lateral, menu, popover, tooltip) são escritos à mão mesmo assim, a partir do código do Intraweb: a entrada de TOR-1156 de `docs/decisions.md` tem a comparação e os motivos.
4. Todo elemento que pode receber o foco mostra o anel de foco: as classes de `focusRingClass` de `src/shared/focus-ring.ts` (`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus`). `outline-focus` é a classe do token `--border-focus`. Uma exceção: um controle de formulário (TextInput) mostra a aparência de foco dos controles do Intraweb, a borda na cor do foco e um anel de 3 pixels (`focus:border-focus focus:ring-3 focus:ring-info focus:outline-none`), de `src/shared/control.ts`.
5. Um ícone que é só decoração tem `aria-hidden="true"`. Um ícone é desenhado com `currentColor`, e por isso tem a cor do texto.
6. Uma classe de um movimento ou de uma transição tem a variante do Tailwind `motion-safe:`, e assim uma pessoa que pediu menos movimento ao dispositivo não recebe nenhum.

### Estilos

1. Um componente é estilizado só com classes do Tailwind CSS 4, escritas no arquivo `.tsx` dele. O pacote não tem arquivo CSS para um componente. O único arquivo CSS dele é `css/tailwind.css`, que diz ao Tailwind de um app para ler os arquivos gerados.
2. Um nome de classe é escrito por inteiro, como um único texto: `"bg-primary"`. O Tailwind lê os arquivos como texto, e por isso não encontra um nome que o código monta a partir de partes (`"bg-" + color`).
3. Uma cor é sempre uma classe de token do seu grupo: um fundo é `bg-<name>` (`bg-primary`, `bg-surface`), uma cor de texto é `text-<name>` (`text-primary`, `text-tertiary`), uma cor de borda é `border-<name>` (`border-default`), o outline do foco é `outline-focus`, e a cor de um ícone é `text-icon`, `text-icon-strong` ou `text-icon-brand`. `border-current`, `bg-current`, `border-transparent` e `bg-transparent` são permitidas. Uma cor de nível 1 (`bg-brand-700`), uma cor padrão do Tailwind (`bg-red-500`) e uma cor bruta (`bg-[#f00]`) nunca são usadas.
   - Quando o app Intraweb tem o mesmo componente, cada parte tem o token que o componente do Intraweb usa. As escolhas para os 6 primeiros componentes estão na entrada de TOR-1131 de [`docs/decisions.md`](../../docs/decisions.md).
4. Um tamanho de fonte é `text-xs`, `text-sm`, `text-base` ou `text-lg` (e `text-2xl` e `text-3xl` para o número grande de StatCard), escrito como o Intraweb escreve. Onde o Intraweb escreve só o tamanho, a classe é só o tamanho: `text-xs`, `text-sm`, `text-base`, `text-lg`. A altura de linha dela é então uma proporção do tamanho da fonte (16, 20, 24 e 28 pixels com o tamanho de texto em 100%), que o preset dos tokens escreve na classe. Onde o Intraweb usa um estilo de texto, que tem a altura de linha como um comprimento, a classe tem a altura de linha como um passo do espaçamento: `text-xs/4` (16 pixels, o estilo de texto `label-sm`), `text-sm/5` (20 pixels, `label`), `text-base/6` (24 pixels, `heading-card`), `text-lg/7` (28 pixels, `heading-section`). As duas formas dão a mesma linha com o tamanho de texto em 100% e diferem por uma parte de um pixel em 90%, 115% e 130%, então um componente usa a forma que o componente do Intraweb tem (entrada do TOR-1223 de [`docs/decisions.md`](../../docs/decisions.md), item 5). Uma fonte é `font-body` (texto normal), `font-heading` (um título, um botão, uma aba) ou `font-mono`. `font-heading` é a Poppins, que os apps carregam nos pesos 400, 500 e 600, e por isso o peso dela é `font-normal`, `font-medium` ou `font-semibold`, nunca `font-bold`. O texto de uma aba e de um link com a aparência de uma é `font-heading text-sm/5 font-medium`: os valores do estilo de texto `label` do Intraweb. O texto de um botão é `font-heading font-medium` com `text-sm` ou `text-base`, como no Button do Intraweb. O raio é `rounded-md` para um botão ou um campo e `rounded-lg` para um menu; `rounded-xl` e `rounded-2xl` são para um card e um drawer. Dois formatos não são tokens: um círculo completo ou uma pílula (`rounded-full`), e o trilho da aparência segmentada (`rounded-[10px]`, o valor do Intraweb). A sombra é uma entre `shadow-sm`, `shadow-card`, `shadow-lg`, `shadow-xl` e `shadow-2xl`; um menu tem `shadow-lg`.
5. Um padding, uma margem e um gap são uma classe padrão de espaçamento do Tailwind (`px-4`, `gap-2`), que é um múltiplo do token `--spacing`.
6. Estes são escritos como valores simples, porque não mudam com o tema: a largura de uma borda ou de um outline (`border`, `border-2`, `outline-2`), um peso de fonte (`font-bold`), uma largura em pixels que não é um passo da escala de espaçamento (`border-[1.5px]`), um tamanho em `em` ou `%`, uma duração, e um `z-index` (`z-10`). Um comprimento em `rem` nunca é usado.
7. Quando duas classes de um elemento definem a mesma propriedade em estados diferentes, o estado que precisa vencer tem a variante do Tailwind que o Tailwind escreve depois no CSS. A ordem que o Tailwind usa: sem variante do Tailwind, `hover:`, `focus:`, `focus-visible:`, `disabled:`, depois `aria-*:`, depois um breakpoint (`md:`, `lg:`). Quando essa ordem não é a necessária, a classe escreve as duas condições: `disabled:hover:border-default`.
8. Um elemento que outra classe precisa selecionar recebe uma classe marcadora com o nome do componente: `group/toggle`, `group/split-button`. `peer` não precisa de nome.
9. Um elemento interno tem o atributo `data-slot` com o nome da parte, e assim um app pode selecionar esse elemento.
10. O texto sobre o seu fundo tem um contraste de 4.5 ou mais nos dois temas. Cada par de token de texto e token de fundo que um componente usa está no teste de contraste de `packages/tokens/src/tokens.test.ts`.

O teste `src/tailwind.test.tsx` renderiza todos os componentes, e verifica que o Tailwind gera o CSS de todas as classes, as regras 1, 3, 4 e 6 (sem `rem`), a ordem da regra 7, e a variante do Tailwind `motion-safe:`. O teste `src/shared/class-names.test.ts` verifica que uma classe do app substitui a classe da biblioteca.

### O que o teste de todo componente cobre

Os testes usam Vitest, Testing Library e `@testing-library/user-event`, que pressiona teclas do jeito que uma pessoa faz.

1. Ele renderiza, com o papel e o nome acessível corretos. O nome acessível é o texto que um leitor de tela diz para o elemento.
2. Cada variante e cada tamanho, a partir das listas exportadas.
3. Cada estado, lido do atributo que um leitor de tela lê.
4. A `className` do app está no elemento mais externo, depois das classes da biblioteca, e substitui a classe da biblioteca da mesma propriedade CSS.
5. Outro atributo nativo chega ao elemento nativo principal, e `ref` aponta para ele.
6. O teclado: todas as teclas a que o componente responde.
7. Um componente sem `"use client"` renderiza no servidor (`renderToString`).

### Depois do código

1. O componente está em uma página de `apps/playground`, com todas as variantes e todos os estados.
2. Este arquivo tem as props do componente e um exemplo curto.

## Os controles de formulário e os componentes de feedback da fase 8

Estes componentes foram adicionados na fase 8 (TOR-1124). Eles vêm de `@toraline.tech/ui`, precisam das 3 linhas de CSS de [Como usar o tema em um app Next.js](#como-usar-o-tema-em-um-app-nextjs) e seguem as [regras que todo componente segue](#regras-que-todo-componente-segue). Cada um tem as partes, as classes e as medidas do mesmo componente do app Intraweb. A página `/forms-feedback` de [`apps/playground`](../../apps/playground/README.md) mostra cada um com todas as variantes e estados.

### `Select`

Um select: um controle em que a pessoa escolhe um valor de uma lista. Ele não tem label próprio: coloque-o dentro de [`Field`](#field).

```tsx
import { Field, Select } from "@toraline.tech/ui";
import type { SelectOption } from "@toraline.tech/ui";

<Field label="Kind of contract" error={kindError}>
  <Select name="kind" defaultValue="monthly">
    <option value="monthly">Monthly</option>
    <option value="hourly">By the hour</option>
  </Select>
</Field>

<Select aria-label="State" size="sm" className="w-auto" value={state} onChange={changeState}>
  <option value="open">Open</option>
  <option value="closed">Closed</option>
</Select>

const tagOptions: SelectOption[] = [
  { value: "", label: "All tags" },
  { value: "1", label: "Home" },
  { value: "2", label: "Work", disabled: true },
];

<Field label="Tag" className="max-w-xs">
  <Select name="tag" value={tag} onChange={changeTag} options={tagOptions} />
</Field>
```

| Prop | Valores | Significado |
|---|---|---|
| `size` | `"md"` (padrão), `"sm"` | Os tamanhos de todo controle de formulário (`controlSizes`): `md` tem 48 pixels de altura em uma tela pequena e 40 pixels a partir do breakpoint `lg`, `sm` tem 32 pixels. Ela substitui o atributo HTML `size` |
| `children` | Elementos `<option>` e `<optgroup>` | As opções |
| `options` | `SelectOption[]`: itens `{ value, label, disabled? }` | As opções como uma lista: um `<option>` para cada item, na ordem da lista, lida quando `children` está ausente. Um primeiro item com o valor `""` é o texto mostrado antes de a pessoa escolher. Um item com `disabled: true` é mostrado, mas não pode ser escolhido |
| `aria-invalid` | `true` | O select tem a borda vermelha de um campo que não é válido. O Field define esse atributo quando tem um erro |
| `disabled` | O atributo HTML | O select não pode receber o foco e não pode ser alterado. Ele tem um fundo discreto e um texto discreto |

- É um `<select>` nativo: o navegador mostra a lista de opções e cuida do teclado. A biblioteca esconde a seta do navegador e mostra a sua própria, a 12 pixels da borda direita.
- As opções são filhos `<option>` ou a lista `options`. `children` vence quando os dois são dados. `<Field label="Tag"><Select options={tagOptions} /></Field>` é um select com label em uma peça só: ele substitui o componente `SelectField` que o monorepo do portfólio e o boilerplate tinham, com `label` no Field e `options` no Select; `className` vai no Field para dimensionar o campo inteiro, ou no Select para dimensionar só o controle.
- A caixa, os tamanhos e as aparências de foco, de desabilitado e de não válido são as do TextInput (`controlClassNames`), como no Intraweb.
- A seta é uma imagem dentro de uma classe, como no Intraweb. Uma imagem em uma classe não pode ler um token, então a linha dela é o cinza `#667085` em todos os temas.
- Elemento nativo principal: o `<select>`. `className`, todas as outras props (`name`, `value`, `defaultValue`, `onChange`, `required`) e `ref` vão para ele. Uma classe de largura do app (`w-auto`, `w-40`) substitui a largura total.
- Leitor de tela: dentro do Field, o label, a dica e a mensagem de erro ficam ligados a ele. Sozinho, ele precisa de `aria-label`.
- Os tipos `SelectProps` e `SelectOption` são exportados. Ele não tem `"use client"`.

### `Textarea`

Um campo de texto com mais de uma linha. Ele não tem label próprio: coloque-o dentro de [`Field`](#field).

```tsx
import { Field, Textarea } from "@toraline.tech/ui";

<Field label="Notes" optional hint="200 characters at most.">
  <Textarea name="notes" rows={3} maxLength={200} />
</Field>
```

| Prop | Valores | Significado |
|---|---|---|
| `rows` | O atributo HTML | A altura, em linhas de texto. Quando falta: 2, o valor do navegador |
| `aria-invalid` | `true` | O textarea tem a borda vermelha de um campo que não é válido. O Field define esse atributo quando tem um erro |
| `disabled` | O atributo HTML | O textarea não pode receber o foco e não pode ser alterado. Ele tem um fundo discreto e um texto discreto |

- É um `<textarea>` nativo com a caixa e as aparências de foco, de desabilitado e de não válido do TextInput, como no Intraweb. Ele tem um tamanho só e nenhuma prop `size`: texto de 16 pixels em uma tela pequena e de 14 pixels a partir do breakpoint `lg`.
- Elemento nativo principal: o `<textarea>`. `className`, todas as outras props (`name`, `value`, `defaultValue`, `onChange`, `placeholder`, `maxLength`, `readOnly`) e `ref` vão para ele. Uma classe de largura do app (`w-40`) substitui a largura total.
- A pessoa pode mudar o tamanho dele com o canto que o navegador mostra. `className="resize-none"` remove esse canto.
- Leitor de tela: dentro do Field, o label, a dica e a mensagem de erro ficam ligados a ele. Sozinho, ele precisa de `aria-label`.
- O tipo `TextareaProps` é exportado. Ele não tem `"use client"`.

### `DecimalInput`

Um campo de texto para um número com decimais: um preço, uma quantidade, uma taxa. Ele não tem label próprio: coloque-o dentro de [`Field`](#field).

```tsx
"use client";
import { useState } from "react";
import { DecimalInput, Field, parseDecimalInput } from "@toraline.tech/ui";

const [priceText, setPriceText] = useState("");
const price = parseDecimalInput(priceText); // a number, null for an empty text, NaN for a text that is not a number
const priceError = price !== null && Number.isNaN(price) ? "Type a number, for example 12,50." : undefined;

<Field label="Price" error={priceError}>
  <DecimalInput name="price" value={priceText} onChange={(event) => setPriceText(event.target.value)} />
</Field>
```

| Prop | Valores | Significado |
|---|---|---|
| `size` | `"md"` (padrão), `"sm"` | Os tamanhos de todo controle de formulário, como em [`TextInput`](#textinput) |
| `icon` | Um componente de ícone | Um ícone mostrado dentro do campo, à esquerda. Veja [Ícones](#ícones) |
| `inputMode` | `"decimal"` (padrão), e os outros valores do atributo HTML | O teclado que um celular mostra. `decimal`: os dígitos e o separador decimal |
| `aria-invalid`, `disabled` | Como no TextInput | As aparências de um campo que não é válido e de um campo desabilitado |

- É um [`TextInput`](#textinput) com `type="text"` e `inputMode="decimal"`, como no Intraweb. Os tipos recusam a prop `type`. Ele não é `type="number"`: em alguns idiomas o navegador recusa uma vírgula em um campo assim, e a roda do mouse muda o valor dele.
- O valor dele é o texto que a pessoa digitou. O campo não muda o texto e não recusa nenhum caractere. O app lê o número e mostra a sua própria mensagem de erro pelo Field.
- `parseDecimalInput(text)` lê o texto como um número, do jeito que o Intraweb faz. Com uma vírgula no texto, a vírgula é o separador decimal e todo ponto é um separador de milhar: `"1.234,5"` é `1234.5`. Sem vírgula, um ponto é o separador decimal: `"2.5"` é `2.5`. Um texto vazio é `null`. Um texto que não é um número é `NaN`.
- `decimalToInput(value)` escreve um número como o texto do campo, com vírgula: `0.4` é `"0,4"`. `null` e `undefined` são o texto vazio.
- As duas funções seguem o jeito de escrever um número no Brasil, o idioma do Intraweb. Um número em inglês com vírgula entre os milhares (`"1,234.5"`) não é lido corretamente.
- Elemento nativo principal: o `<input>`. `className`, todas as outras props e `ref` vão para ele, como no TextInput. Uma classe de largura do app (`w-24`) substitui a largura total.
- O tipo `DecimalInputProps` é exportado. Ele não tem `"use client"`.

### `FileUpload`

Um controle de formulário que recebe um arquivo: a pessoa escolhe o arquivo ou o solta na área. Ele não tem rótulo próprio: coloque-o dentro de [`Field`](#field).

```tsx
"use client";

import { Field, FileUpload } from "@toraline.tech/ui";

<Field label="Photo ID" hint="PDF, JPG or PNG, up to 10 MB." error={uploadError}>
  <FileUpload
    accept=".pdf,image/jpeg,image/png"
    fileName={file?.name}
    loading={isUploading}
    progress={progress}
    onFileSelect={(chosen) => checkAndSend(chosen)}
  />
</Field>
```

| Prop | Valores | Significado |
|---|---|---|
| `onFileSelect` | `(file: File) => void`. Obrigatório | Chamada com o arquivo que a pessoa escolheu ou soltou. O app confere o tamanho e o tipo, e envia |
| `fileName` | Texto | O nome do arquivo atual. Quando falta: a área está vazia |
| `fileMeta` | Texto ou elementos | Uma segunda linha sobre o arquivo atual, por exemplo o tamanho |
| `loading` | `true`, `false` (padrão) | `true` enquanto o arquivo é enviado. Pressionar ou soltar um arquivo não faz nada, e a área mantém o foco do teclado |
| `progress` | Um número de 0 a 100 | Quanto foi enviado, como uma barra de progresso. Quando falta durante `loading`: um círculo que gira |
| `actions` | Elementos | Controles abaixo da área, por exemplo "Try again". Pressionar um deles não escolhe um arquivo |
| `labels` | `{ choose, replace, uploading }` | Os textos. Cada um que falta fica em inglês: "Choose a file or drop it here", "Choose another file", "Uploading" |
| `accept` | O atributo HTML | Os tipos de arquivo que a pessoa pode escolher. Ele não impede um arquivo solto de outro tipo, então o app também confere |
| `disabled` | O atributo HTML | Nenhum arquivo pode ser escolhido. A área tem metade da opacidade |

- Um envio que falhou é o `error` de `Field`: a borda fica vermelha e a mensagem aparece abaixo da área.
- É um `<input type="file">` de verdade. Depois de cada escolha ele fica vazio de novo, então o mesmo arquivo pode ser escolhido duas vezes. O arquivo está só em `onFileSelect`: um formulário enviado não o tem.
- `required`: o navegador não envia o formulário enquanto não há `fileName`, e envia quando há. Um leitor de tela diz que o arquivo é obrigatório nos dois casos. O formulário não espera o `loading`: o app desativa o botão de enviar enquanto o arquivo é enviado.
- Teclado: Tab leva o foco até ele, Enter e Espaço abrem os arquivos do aparelho.
- Leitor de tela: o rótulo de `Field` é o nome dele. O que a área mostra é a descrição, seguida da dica ou da mensagem de erro. Sem `Field`, passe `aria-label`.
- Elemento nativo principal: o `<input>`. `className` vai para o elemento mais externo. Todas as outras props e `ref` vão para o `<input>`. As partes internas têm `data-slot`: `area`, `content`, `input`, `upload-icon`, `spinner`, `choose`, `file-name`, `file-meta`, `replace`, `uploading`, `actions`.
- Os tipos `FileUploadProps` e `FileUploadLabels` são exportados. Ele tem `"use client"`.

### `Checkbox` e `CheckboxControl`

`Checkbox` é uma caixa de seleção com o seu label. `CheckboxControl` é só a caixa, para uma lista ou uma tabela que tem o seu próprio label.

```tsx
import { Checkbox, CheckboxControl } from "@toraline.tech/ui";

<Checkbox label="Send the invoice by e-mail" name="send" checked={send} onChange={changeSend} />

<CheckboxControl id="task-12" checked={done} onChange={changeDone} />
<label htmlFor="task-12">Buy the flowers</label>

<CheckboxControl aria-label="Select the order 12" />
```

| Prop | Componente | Valores | Significado |
|---|---|---|---|
| `label` | `Checkbox` | Texto ou elementos, obrigatório | O nome visível, mostrado depois da caixa. Um clique nele muda a caixa |
| `changed` | `CheckboxControl` | `true`, `false` (padrão) | `true` para um valor que a pessoa mudou e que ainda não foi salvo, por exemplo em uma tabela que é editada no lugar. A caixa tem uma borda e um anel laranja |
| `checked`, `defaultChecked`, `onChange` | Os dois | Os atributos HTML, como o React os usa | `checked` com `onChange` controla a caixa a partir do app. `defaultChecked` define só como ela começa |
| `disabled` | Os dois | O atributo HTML | A caixa não pode receber o foco e não pode ser alterada. Ela tem metade da sua opacidade |

- A caixa é um `<input type="checkbox">` de verdade, desenhado pela biblioteca: 20 pixels, um canto de 6 pixels, uma borda de 1,5 pixel. Marcada, ela tem a cor da ação principal e um sinal de marcado. A tecla Tab move o foco para ela, a tecla Espaço muda a caixa, e um leitor de tela diz "marcado" ou "não marcado".
- O foco do teclado mostra o anel de foco da biblioteca (o outline), não o anel de um campo de texto.
- `Checkbox`: o elemento mais externo é o `<label>`, e `className` vai para ele. `CheckboxControl`: o elemento mais externo é um `<span>` com o tamanho da caixa, e `className` vai para ele. Nos dois, todas as outras props (`name`, `value`, `id`, `required`) e `ref` vão para o `<input>`.
- `CheckboxControl` não tem nome próprio. Dê a ele `aria-label`, ou o `id` para o qual um `<label>` do app aponta. Dentro de [`Field`](#field) ele recebe o label, a dica e a mensagem de erro do Field.
- Uma caixa de seleção não tem aparência de "não válido" nem o estado "parcialmente marcado" (indeterminate): o Intraweb não tem nenhum dos dois.
- Uma caixa com `changed` tem o atributo `data-changed="true"`.
- Os tipos `CheckboxProps` e `CheckboxControlProps` são exportados. Nenhum dos dois tem `"use client"`.

### `RadioCard`

Uma opção de uma lista em que só uma pode ser escolhida, como um card com um título e um texto curto. Coloque os cards de uma lista dentro de [`FieldGroup`](#fieldgroup).

```tsx
import { FieldGroup, RadioCard } from "@toraline.tech/ui";

<FieldGroup legend="How do you want to get it?" error={deliveryError}>
  <RadioCard name="delivery" value="ship" label="Delivery" hint="We send it to your address" />
  <RadioCard name="delivery" value="pickup" label="Pick up" hint="At the shop" />
</FieldGroup>
```

| Prop | Valores | Significado |
|---|---|---|
| `label` | Texto ou elementos. Obrigatória | O título da opção, e o nome dela para um leitor de tela |
| `hint` | Texto ou elementos | Um texto curto abaixo do título. Um leitor de tela lê o texto depois do nome |
| `name`, `value` | Os atributos HTML | Dê o mesmo `name` a todos os cards de uma lista: o navegador então mantém só um selecionado |
| `checked`, `defaultChecked`, `onChange` | Os atributos HTML, como o React os usa | `checked` com `onChange` controla o card a partir do app. `defaultChecked` define só como ele começa |
| `disabled` | O atributo HTML | O card não pode receber o foco e não pode ser selecionado. Ele tem metade da sua opacidade |

- É um `<input type="radio">` de verdade dentro de um `<label>`: um clique em qualquer parte do card seleciona a opção. Tab vai para o card selecionado da lista, e as setas do teclado selecionam o próximo ou o anterior.
- O card tem a largura do lugar em que está, o canto de um campo (`rounded-md`) e um padding de 16 pixels. Selecionado, ele tem uma borda de 2 pixels, o fundo `bg-subtle` e um círculo grosso. Os textos não se movem.
- Elemento nativo principal: o `<input>`. Todas as outras props e `ref` vão para ele. `className` vai para o elemento mais externo, o `<label>`. As partes internas têm o atributo `data-slot` com os valores `input`, `label` e `hint`.
- O tipo `RadioCardProps` é exportado. Ele não tem `"use client"`.

### `ChoiceChip`

Uma opção de uma lista curta, como um chip, por exemplo uma opção que filtra uma lista. Coloque os chips dentro de [`FieldGroup`](#fieldgroup).

```tsx
import { ChoiceChip, FieldGroup } from "@toraline.tech/ui";

<FieldGroup legend="Kind" layout="wrap">
  <ChoiceChip type="checkbox" name="kind" value="plants" label="Plants" />
  <ChoiceChip type="checkbox" name="kind" value="flowers" label="Flowers" />
</FieldGroup>

<FieldGroup legend="Items in stock" layout="wrap">
  <ChoiceChip type="radio" name="stock" value="all" label="All" defaultChecked />
  <ChoiceChip type="radio" name="stock" value="in" label="In stock" />
</FieldGroup>
```

| Prop | Valores | Significado |
|---|---|---|
| `type` | `"radio"`, `"checkbox"`. Obrigatória | `"radio"`: só um chip do grupo pode ser escolhido. `"checkbox"`: qualquer quantidade pode |
| `label` | Texto ou elementos. Obrigatória | O texto do chip, e o nome dele para um leitor de tela |
| `name`, `value` | Os atributos HTML | Com `"radio"`, dê o mesmo `name` a todos os chips do grupo |
| `checked`, `defaultChecked`, `onChange` | Os atributos HTML, como o React os usa | `checked` com `onChange` controla o chip a partir do app. `defaultChecked` define só como ele começa |
| `disabled` | O atributo HTML | O chip não pode receber o foco e não pode ser alterado. Ele tem metade da sua opacidade |

- É um `<input>` de verdade que cobre o chip e não pode ser visto, dentro de um `<label>`. O teclado funciona como no controle nativo: Espaço muda um checkbox, e as setas escolhem outro radio.
- O chip tem 44 pixels de altura, com o texto em uma linha. Um texto que não cabe é cortado com "...".
- Elemento nativo principal: o `<input>`. Todas as outras props e `ref` vão para ele. `className` vai para o elemento mais externo, o `<label>`. As partes internas têm o atributo `data-slot` com os valores `input` e `label`.
- A lista `choiceChipTypes` e os tipos `ChoiceChipProps` e `ChoiceChipType` são exportados. Ele não tem `"use client"`.

### `FieldGroup`

Um grupo de opções que respondem a uma pergunta: o nome dele, as opções e, abaixo delas, uma dica ou uma mensagem de erro. [`Field`](#field) é para um controle; FieldGroup é para uma lista de radios ou de caixas de seleção.

```tsx
import { FieldGroup, RadioCard } from "@toraline.tech/ui";

<FieldGroup legend="How do you want to get it?" error={deliveryError}>
  <RadioCard name="delivery" value="ship" label="Delivery" hint="We send it to your address" />
  <RadioCard name="delivery" value="pickup" label="Pick up" hint="At the shop" />
</FieldGroup>
```

| Prop | Valores | Significado |
|---|---|---|
| `legend` | Texto ou elementos. Obrigatória | O nome do grupo. Um leitor de tela diz o nome antes da primeira opção |
| `hideLegend` | `true`, `false` (padrão) | `true` quando o nome já está visível em outro lugar, por exemplo o título de um [`Sheet`](#sheet): só um leitor de tela recebe o nome |
| `hint` | Texto ou elementos | Um texto curto de ajuda, mostrado abaixo das opções enquanto o grupo não tem erro |
| `error` | Texto ou elementos | A mensagem de erro, mostrada abaixo das opções com um ícone, no lugar da dica |
| `layout` | `"stack"` (padrão), `"wrap"`, `"scroll"` | `"stack"`: uma opção abaixo da outra. `"wrap"`: lado a lado, e na próxima linha quando não cabem. `"scroll"`: em uma linha que rola para o lado, e a página não rola. A linha abre na primeira opção escolhida |
| `children` | Elementos. Obrigatória | As opções, com 8 pixels entre elas |

- Elemento nativo principal: um `<fieldset>`. `className`, todas as outras props e `ref` vão para ele. `disabled` desabilita todas as opções. As partes internas têm o atributo `data-slot` com os valores `legend`, `options`, `hint`, `error` e `error-icon`.
- A dica tem a cor da dica do [`Field`](#field), com o mesmo contraste.
- Leitor de tela: o nome é um `<legend>`, e a dica ou a mensagem de erro que está sendo mostrada é lida junto com ele (`aria-describedby`).
- A lista `fieldGroupLayouts` e os tipos `FieldGroupProps` e `FieldGroupLayout` são exportados. Ele não tem `"use client"`: só a linha de `layout="scroll"` roda no navegador.

### `StatusBadge`

Um badge que mostra o estado de uma coisa: um texto curto em uma pílula na cor do seu significado.

```tsx
import { StatusBadge } from "@toraline.tech/ui";

<StatusBadge label="Paid" variant="success" dot />
```

| Prop | Valores | Significado |
|---|---|---|
| `label` | Texto ou elementos, obrigatório | O texto do badge |
| `variant` | `"neutral"` (padrão), `"success"`, `"warning"`, `"error"`, `"info"` | A aparência. `neutral`: um estado sem sentido de bom ou ruim. `success`: concluído ou bom. `warning`: precisa de atenção. `error`: falhou ou ruim. `info`: um fato |
| `dot` | `true`, `false` (padrão) | `true` mostra um ponto de 6 pixels na cor mais forte da variante, antes do texto |

- O texto tem 12 pixels no peso 500 da fonte de título, e fica em uma linha só.
- O texto precisa dizer o estado por si só. A cor e o ponto são decoração; um leitor de tela pula o ponto.
- Elemento nativo principal: o `<span>`. `className`, todas as outras props e `ref` vão para ele. Ele tem `data-variant`. O ponto tem `data-slot="dot"`.
- A lista `statusBadgeVariants` e os tipos `StatusBadgeProps` e `StatusBadgeVariant` são exportados. Ele não tem `"use client"`.

### `CountBadge`

Uma pílula pequena com um número: quantas coisas esperam, por exemplo ao lado do texto de uma aba ou de um link de um menu.

```tsx
import { CountBadge } from "@toraline.tech/ui";

<CountBadge count={pendingOrders} label={`${pendingOrders} pending orders`} />
<CountBadge count={12} label="12 messages not read" variant="brand" />
```

| Prop | Valores | Significado |
|---|---|---|
| `count` | Um número, obrigatório | O número que o badge mostra |
| `label` | Texto, obrigatório | O que o número significa, com o número dentro (`"3 pending orders"`). Ele não é mostrado. Um leitor de tela o lê no lugar do número |
| `variant` | `"warning"` (padrão), `"brand"` | A aparência. `warning`: coisas que precisam de atenção. `brand`: uma contagem simples, na cor da ação principal |

- O badge tem 20 pixels de altura e pelo menos 20 pixels de largura: um dígito é um círculo, e um número mais longo o deixa mais largo. O texto tem 12 pixels no peso 500 da fonte de título, com dígitos da mesma largura.
- Leitor de tela: o número que é mostrado tem `aria-hidden="true"`, e `label` está na página como texto que não é mostrado (`sr-only`). O Intraweb escreve `label` como `aria-label` no `<span>`; um leitor de tela nem sempre lê `aria-label` em um elemento sem role.
- O app escreve `label`, no seu próprio idioma. A biblioteca não formata o número: `count={1234}` mostra `1234`.
- Elemento nativo principal: o `<span>` mais externo. `className`, todas as outras props e `ref` vão para ele. Ele tem `data-variant`. As partes internas têm `data-slot="count"` e `data-slot="label"`.
- A lista `countBadgeVariants` e os tipos `CountBadgeProps` e `CountBadgeVariant` são exportados. Ele não tem `"use client"`.

### `IconWithCount`

Um ícone com um número no canto superior direito, por exemplo os itens de um carrinho. Um item do [`BottomNav`](#bottomnav) já tem isso, com `count`.

```tsx
import { ShoppingCart } from "lucide-react";
import { IconWithCount } from "@toraline.tech/ui";

<a href="/cart" className="flex items-center gap-3">
  <IconWithCount icon={ShoppingCart} count={3} behind="page" />
  <span aria-hidden="true">Cart</span>
  <span className="sr-only">Cart, 3 items</span>
</a>
```

| Prop | Valores | Significado |
|---|---|---|
| `icon` | Um componente, obrigatório | O ícone: um componente que desenha um `<svg>` com a cor do texto, por exemplo um ícone do `lucide-react` |
| `count` | Um número, obrigatório | O número no canto do ícone. Com `0`, só o ícone aparece |
| `behind` | `"surface"` (padrão), `"page"`, `"inverse"` | O que está atrás do ícone: o anel em volta do número tem essa cor. `surface`: um card ou uma barra. `page`: a página. `inverse`: uma pílula escura |

- O ícone tem 24 pixels. O número é uma pílula com 16 pixels de altura e pelo menos 16 pixels de largura, na cor de destaque, com um anel de 2 pixels. Ele começa 4 pixels acima do ícone e termina 7 pixels depois dele. Um número mais longo cresce para a esquerda, sobre o ícone.
- O número não ocupa espaço no layout. Deixe 12 pixels entre o ícone e o texto ao lado dele (`gap-3`).
- Leitor de tela: ele é decoração, com `aria-hidden="true"`. O app escreve a contagem no nome do link, como no exemplo: "Cart, 3 items" em um só texto escondido, e a palavra visível com `aria-hidden="true"`.
- A biblioteca não formata nem limita o número: `count={128}` mostra `128`.
- Elemento nativo principal: o `<span>` mais externo. `className`, todas as outras props e `ref` vão para ele. As partes internas têm `data-slot="count"` e `data-slot="digits"`.
- A lista `iconWithCountBackgrounds` e os tipos `IconWithCountProps` e `IconWithCountBackground` são exportados. Ele não tem `"use client"`.

### `ItemTag`

Uma etiqueta pequena que diz uma coisa sobre um item, por exemplo o preço, ou "Main" em uma foto. A ponta direita dela é em bico, como uma etiqueta de papel.

```tsx
import { ItemTag } from "@toraline.tech/ui";

<ItemTag variant="accent">Made to order</ItemTag>

<div className="relative">
  <img src={photo} alt="A plant in a clay pot" />
  <ItemTag className="absolute bottom-2 left-0">Main</ItemTag>
</div>
```

| Prop | Valores | Significado |
|---|---|---|
| `children` | Texto ou elementos. Obrigatória | O texto da etiqueta |
| `variant` | `"surface"` (padrão), `"accent"`, `"primary"` | As cores: `bg-surface`, `bg-accent-subtle`, ou `bg-primary` com o texto `text-inverse` |
| `pointed` | `true` (padrão), `false` | `false`: a ponta direita é reta |

- Ela tem 32 pixels de altura, com o texto de 14 pixels em uma linha. Um texto que não cabe é cortado com "...", e o bico continua.
- Ela não tem uma posição própria: o app a coloca no lugar. Com `variant="surface"` ela é para uma foto ou um fundo colorido: em um card ela tem a cor do card.
- É só texto, não um botão ou um link. Para o estado de um item use `StatusBadge`, e para uma tag com cor própria use `TagBadge`.
- Elemento nativo principal: o `<span>`. `className`, todas as outras props e `ref` vão para ele. Ele tem `data-slot="item-tag"`, e o texto tem `data-slot="text"`.
- A lista `itemTagVariants` e os tipos `ItemTagProps` e `ItemTagVariant` são exportados. Ele não tem `"use client"`.

### `Panel`

Um card que agrupa conteúdo: a caixa com sombra que contém uma parte de uma página.

```tsx
import { Button, Panel } from "@toraline.tech/ui";

<Panel
  id="contract"
  title="Contract"
  subtitle="What the client pays for each month"
  actions={<Button variant="secondary" size="sm">Edit</Button>}
>
  <p>Monthly contract, signed in March.</p>
</Panel>
```

| Prop | Valores | Significado |
|---|---|---|
| `title` | Texto ou elementos | O título do card: um título de nível 2 (`<h2>`) no topo dele |
| `subtitle` | Texto ou elementos | Uma linha discreta abaixo do título. Ela é mostrada só quando o card tem um título |
| `actions` | Elementos | Botões ou links no canto superior direito do card. Em um card estreito eles vão para baixo do título |
| `children` | Elementos | O conteúdo do card |
| `id` | O atributo HTML | Faz do card o destino de um link (`href="#contract"`). O card para 24 pixels abaixo do topo da janela |

- O card tem o fundo `bg-surface`, a sombra `shadow-card`, um canto de 12 pixels e um padding de 16 pixels. A partir do breakpoint `md` do Tailwind CSS (uma tela com 768 pixels de largura ou mais) o canto tem 16 pixels e o padding 24 pixels. As partes dele ficam a 16 pixels uma da outra.
- Sem título e sem ações o card não tem cabeçalho.
- O título é sempre um `<h2>`, como no Intraweb. Uma página cujos cards ficam abaixo de um título de outro nível não dá `title` e escreve o seu próprio título em `children`.
- Elemento nativo principal: o `<section>`. `className`, todas as outras props e `ref` vão para ele. A prop `title` substitui o atributo HTML `title` (um tooltip). As partes internas têm `data-slot`: `header`, `titles`, `title`, `subtitle`, `actions`.
- O tipo `PanelProps` é exportado. Ele não tem `"use client"`.

### `EmptyState`

O que uma lista, uma tabela ou uma página mostra quando não tem nada para mostrar: um ícone, um título, um texto curto e uma ação.

```tsx
import { Plus, Users } from "lucide-react";
import { Button, EmptyState } from "@toraline.tech/ui";

<EmptyState title="No client yet" icon={Users} action={<Button icon={Plus}>New client</Button>}>
  Add the first client to start a contract.
</EmptyState>
```

| Prop | Valores | Significado |
|---|---|---|
| `title` | Texto ou elementos, obrigatório | O que está faltando, em poucas palavras: um título de nível 2 (`<h2>`) |
| `icon` | Um componente de ícone | O ícone no círculo acima do título. Veja [Ícones](#ícones). Quando falta: uma bandeja vazia, desenhada pela biblioteca. É decoração: um leitor de tela o pula |
| `children` | Texto ou elementos | O texto abaixo do título: por que o lugar está vazio, ou o que será mostrado aqui. No máximo 448 pixels de largura |
| `action` | Um elemento | O próximo passo, abaixo do texto: um botão ou link |

- Ele tem a aparência de um card: o fundo `bg-surface`, a sombra `shadow-card`, e tudo no meio. O canto e o padding lateral são maiores a partir do breakpoint `md` do Tailwind CSS.
- O mesmo componente mostra "não foi possível carregar": o app dá outro ícone, título e texto, e uma ação que tenta de novo.
- Todo texto é dado pelo app. A biblioteca não tem título padrão.
- Elemento nativo principal: o `<section>`. `className`, todas as outras props e `ref` vão para ele. A prop `title` substitui o atributo HTML `title`. As partes internas têm `data-slot`: `icon`, `title`, `description`, `action`.
- O tipo `EmptyStateProps` é exportado. Ele não tem `"use client"`, então um Server Component pode dar a ele um componente de ícone.

### `StatCard`

Um card com um número: um label, o número, e como ele mudou desde um período anterior.

```tsx
import { ShoppingCart } from "lucide-react";
import { StatCard } from "@toraline.tech/ui";

<StatCard
  label="Sales of the month"
  value="R$ 12.400"
  icon={ShoppingCart}
  tone="tinted"
  trend={{ direction: "up", value: "12%", comparison: "vs. last month" }}
/>
```

| Prop | Valores | Significado |
|---|---|---|
| `label` | Texto ou elementos, obrigatório | O que o número é: um título de nível 3 (`<h3>`) |
| `value` | Texto, um número ou elementos, obrigatório | O número, já escrito como o app quer que ele seja mostrado |
| `icon` | Um componente de ícone | Um ícone em uma caixa de 40 pixels antes do label. Veja [Ícones](#ícones). É decoração: um leitor de tela o pula |
| `tone` | `"default"` (padrão), `"tinted"` | `default`: um card branco. `tinted`: a cor discreta da marca, para o número que mais importa |
| `trend` | Um objeto, veja abaixo | Como o número mudou, mostrado abaixo do número |
| `progress` | `{ value, max, label, tone }` | Uma [`ProgressBar`](#progressbar-e-progressring) na parte de baixo do card, para um número que vai em direção a uma meta. As chaves são as props da ProgressBar com os mesmos nomes; `label` é mostrado acima da barra |

O objeto de `trend` (o tipo `StatCardTrend`):

| Chave | Valores | Significado |
|---|---|---|
| `direction` | `"up"`, `"down"`, obrigatório | `up`: o número cresceu. `down`: ele caiu. Ela dá a seta e o sinal antes do valor: `+` ou `−` |
| `value` | Texto, obrigatório | Quanto ele mudou, sem sinal: `"12%"`, `"3 h"` |
| `comparison` | Texto | Com o que ele é comparado: `"vs. last month"` |
| `upIsGood` | `true` (padrão), `false` | `true` quando um número que cresce é bom (vendas), `false` quando é ruim (custos). Ela dá a cor: verde para bom, vermelho para ruim |

- O número tem 24 pixels, e 32 pixels a partir do breakpoint `md` do Tailwind CSS, no peso 600 da fonte de título, com dígitos da mesma largura.
- O app escreve todo texto e formata todo número. O card adiciona só o sinal da mudança.
- A cor da mudança diz bom ou ruim. O sinal diz a direção, então a cor não é o único jeito de ler a mudança. Um leitor de tela lê o sinal, o valor e a comparação.
- Elemento nativo principal: o `<section>`. `className`, todas as outras props e `ref` vão para ele. Ele tem `data-tone`. As partes internas têm `data-slot`: `header`, `icon`, `label`, `value`, `trend`, `trend-value` (com `data-direction` e `data-meaning`), `trend-icon`, `trend-comparison`.
- A lista `statCardTones` e os tipos `StatCardProps`, `StatCardTone`, `StatCardTrend` e `StatCardProgress` são exportados. Ele não tem `"use client"`.

### `ProgressBar` e `ProgressRing`

Quanto de um todo está feito: como uma parte preenchida de uma linha (`ProgressBar`) ou de um círculo (`ProgressRing`).

```tsx
import { ProgressBar, ProgressRing } from "@toraline.tech/ui";

<ProgressBar label="Hours of the month" value={30} max={40} valueText="30 of 40 h" />
<ProgressBar label="Goal" value={82} tone="success" hideLabel />
<ProgressBar label="Places" value={4} max={5} segmented />

<ProgressRing label="Ideal stock" value={1} max={4} tone="warning" />
<ProgressRing label="Ideal stock" value={1} max={4} size="sm" />
```

| Prop | Componente | Valores | Significado |
|---|---|---|---|
| `value` | Os dois | Um número, obrigatório | Quanto está feito, de 0 a `max`. Um valor fora disso é mostrado como 0 ou como `max` |
| `max` | Os dois | Um número. Padrão: `100` | O valor que significa "tudo feito" |
| `label` | Os dois | Texto, obrigatório | O que ele mede. A ProgressBar o mostra acima da barra. O ProgressRing não o mostra. Nos dois ele é o nome que um leitor de tela diz |
| `tone` | Os dois | `"brand"` (padrão), `"success"`, `"warning"`, `"danger"` | A cor da parte preenchida. `brand`: uma medida simples. `success`: bom. `warning`: precisa de atenção. `danger`: ruim |
| `valueText` | `ProgressBar` | Texto. Padrão: a porcentagem, `"75%"` | O texto do valor, mostrado à direita do label e lido por um leitor de tela |
| `hideLabel` | `ProgressBar` | `true`, `false` (padrão) | `true` mostra só a barra. Um leitor de tela ainda diz o label e o valor |
| `segmented` | `ProgressBar` | `true`, `false` (padrão) | `true`: a barra tem uma parte para cada unidade de `max`, e o texto são os dois números (`"4/5"`) quando falta `valueText` |
| `size` | `ProgressRing` | `"md"` (padrão), `"sm"` | `md`: 64 pixels, com a porcentagem no meio. `sm`: 40 pixels, sem texto, para uma linha de uma lista ou de uma tabela |

- Leitor de tela: o trilho da ProgressBar e o elemento mais externo do ProgressRing têm `role="progressbar"`, `aria-label` (o label), `aria-valuemin="0"`, `aria-valuemax`, `aria-valuenow` (o valor, mantido entre 0 e `max`) e `aria-valuetext` (a porcentagem, ou `valueText`). Um leitor de tela diz, por exemplo, "Hours of the month, 75%". O desenho do anel e a porcentagem no meio dele têm `aria-hidden="true"`.
- A porcentagem é um número inteiro: `value / max`, arredondado. Um `max` de 0 ou menos mostra 0%.
- A barra tem 8 pixels de altura e a largura do seu contêiner. O app escreve `label` e `valueText`, no seu próprio idioma.
- Com `segmented` as partes têm 10 pixels de altura, todas com a mesma largura: 4 pixels entre elas até 12 unidades, e 2 pixels até 30. Com mais unidades, ou quando `max` não é um número inteiro, a barra é uma linha só nas mesmas cores. Uma parte fica preenchida quando a sua unidade está completa. No tom `brand` uma parte preenchida tem a cor da ação principal, e uma vazia a cor da borda padrão.
- Com `segmented` um `value` acima de `max` preenche todas as partes, e o texto mostra o número real (`"6/5"`). `aria-valuenow` fica em `max`.
- A parte preenchida não se move sozinha: não há animação. Nenhum dos dois componentes mostra "carregando sem fim conhecido".
- Contraste: no tema claro a parte preenchida dos tons `success` e `warning` tem um contraste abaixo de 3 sobre o trilho e sobre um card (os valores estão em [`docs/decisions.md`](../../docs/decisions.md)). O valor está sempre lá como texto para um leitor de tela; para uma pessoa que enxerga, use esses tons com o label mostrado, ou o anel `md`.
- `ProgressBar`: o elemento mais externo é um `<div>` que contém a linha do label e o trilho. `className`, todas as outras props e `ref` vão para ele. Ele tem `data-tone`; as partes internas têm `data-slot`: `header`, `label`, `value`, `track`, `fill`, e com `segmented` uma `part` para cada unidade, com `data-filled`.
- `ProgressRing`: o elemento mais externo é o `<div role="progressbar">`. `className`, todas as outras props e `ref` vão para ele. Ele tem `data-size` e `data-tone`; as partes internas têm `data-slot`: `drawing`, `track`, `fill`, `percent`.
- As listas `progressTones` e `progressRingSizes` e os tipos `ProgressBarProps`, `ProgressRingProps`, `ProgressTone` e `ProgressRingSize` são exportados. Nenhum dos dois tem `"use client"`.

## Os overlays

Um overlay é uma parte da tela que abre acima da página: um diálogo, um painel lateral, um menu, um popover, um tooltip. Eles vêm de `@toraline.tech/ui`, como os outros componentes, e foram construídos na fase 9 (TOR-1125) a partir dos overlays do app Intraweb. Eles são escritos à mão, sem biblioteca de primitivos: os motivos estão na entrada de TOR-1156 de [`docs/decisions.md`](../../docs/decisions.md). Um app não configura nada para eles. A página `/overlays` de [`apps/playground`](../../apps/playground/README.md) mostra cada um.

### `useAnchoredPanel`

Um hook (uma função que um componente chama) para um painel flutuante que pertence a um botão: um menu, um popover, um filtro. `ActionMenu` e `Popover` o usam. Um app o usa para um painel próprio.

```tsx
"use client";
import { useAnchoredPanel } from "@toraline.tech/ui";

export function ColumnFilter() {
  const { open, toggle, triggerRef, panelRef, panelStyle, placed, handleEscape } = useAnchoredPanel({
    align: "left",
  });
  return (
    <>
      <button ref={triggerRef} aria-expanded={open} onClick={toggle}>
        Filter
      </button>
      {open ? (
        <div
          ref={panelRef}
          style={panelStyle}
          className={placed ? "fixed z-50" : "invisible fixed z-50"}
          onKeyDown={handleEscape}
        >
          ...
        </div>
      ) : null}
    </>
  );
}
```

| Opção | Valores | Significado |
|---|---|---|
| `side` | `"bottom"` (padrão), `"top"` | O lado do botão em que o painel abre |
| `align` | `"right"` (padrão), `"left"`, `"center"` | Quais bordas do botão e do painel ficam alinhadas |
| `gap` | Um número de pixels. Quando falta: 4 | O espaço entre o botão e o painel |
| `strategy` | `"fixed"` (padrão), `"absolute"` | `fixed`: o painel tem `position: fixed`, para um painel renderizado em `<body>` com `createPortal`. `absolute`: o painel tem `position: absolute` dentro de um elemento posicionado |

Ele retorna `open`, `toggle`, `show`, `close({ restoreFocus })`, `triggerRef` (para o botão), `panelRef` e `panelStyle` (para o painel), `placed` (`false` até o painel ser medido: esconda o painel com a classe `invisible` até lá, ou com `opacity-0` quando um elemento dentro do painel tem `autoFocus`, porque um elemento que está `invisible` não pode receber o foco), `side` (o lado em que o painel está) e `handleEscape` (para o `onKeyDown` do painel).

- O painel abre no lado pedido. Quando ele não cabe ali, ele abre no outro lado, a não ser que esse lado tenha menos espaço.
- O painel mantém 8 pixels até as bordas esquerda e direita da janela.
- O painel é posicionado de novo quando a página rola, quando a janela muda de tamanho e quando o painel muda de tamanho.
- Um clique fora do painel e do botão fecha o painel. Escape fecha o painel, devolve o foco ao botão, e não chega a um Modal ou a um Drawer que está aberto embaixo dele.
- A função `computeAnchoredPosition` calcula a posição a partir de 3 retângulos, sem navegador. Ela também tem os lados `"right"` e `"left"`, que o Tooltip usa.

### `CloseButton`

```tsx
import { CloseButton } from "@toraline.tech/ui";

<CloseButton aria-label="Fechar" onClick={close} />
```

| Prop | Valores | Significado |
|---|---|---|
| `aria-label` | Texto. Quando falta: `"Close"` | O nome do botão para um leitor de tela |
| `onClick` | Uma função | O que o clique faz |
| `variant`, `size`, `disabled` | As props de [`IconButton`](#iconbutton) | Quando faltam: `ghost` e `md` (40 pixels) |

- É um `IconButton` cujo ícone é um xis, desenhado pela biblioteca. Todas as outras props e `ref` vão para o `<button>` dele.
- Ele não tem `"use client"`. O clique é uma função, então o arquivo do app que dá `onClick` é um Client Component.

### `Modal`

```tsx
"use client";
import { useState } from "react";
import { Button, Modal } from "@toraline.tech/ui";

export function NewClient() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>New client</Button>
      {isOpen ? (
        <Modal title="New client" size="md" closeLabel="Close" onClose={() => setIsOpen(false)}>
          ...
        </Modal>
      ) : null}
    </>
  );
}
```

Um diálogo acima da página, para uma tarefa que precisa de toda a atenção. O app renderiza o Modal enquanto ele está aberto e para de renderizá-lo em `onClose`, ou mantém o Modal na árvore e o mostra com a prop `open`.

| Prop | Valores | Significado |
|---|---|---|
| `open` | `true` (padrão), `false` | `false`: o Modal não renderiza nada, não move o foco e não trava a rolagem da página. `true`: o diálogo é mostrado |
| `title` | Texto ou elementos. Obrigatório | O título do diálogo. Ele também é o nome do diálogo para um leitor de tela |
| `onClose` | Uma função. Obrigatório | Chamada quando a pessoa fecha o diálogo: o botão com o xis, a tecla Escape, ou um clique na camada escura |
| `children` | Elementos | O conteúdo |
| `actions` | Elementos | Botões ou links ao lado do título, antes do botão que fecha |
| `size` | `"md"`, `"lg"` (padrão), `"xl"`, `"full"` | A maior largura que o diálogo alcança: 512, 672, 896 e 1152 pixels |
| `closeLabel` | Texto. Quando falta: `"Close"` | O nome do botão que fecha, para um leitor de tela |
| `discardConfirmation` | `{ title, description, discardLabel, keepEditingLabel }` | Os 4 textos da pergunta antes de as alterações não salvas serem perdidas. Quando falta: o diálogo nunca pergunta. Veja [`DiscardConfirmation`](#discardconfirmation) |
| `fallbackFocus` | Um ref para um elemento | Para onde o foco vai quando o diálogo fecha e o elemento que o abriu saiu da página, por exemplo o botão de uma linha apagada. Quando falta: nenhum elemento recebe o foco nesse caso |

- Foco: quando o diálogo abre, o foco vai para o elemento dentro dele que tem o atributo `data-overlay-autofocus`, ou para o próprio diálogo. Quando ele fecha, o foco volta para o elemento que o tinha antes, por exemplo o botão que o abriu. Quando esse elemento não está mais na página, o foco vai para o elemento de `fallbackFocus`.
- Teclado: Tab e Shift+Tab ficam dentro do diálogo; depois do último elemento vem o primeiro. Escape fecha o diálogo. Com vários overlays abertos, Escape fecha só o mais novo.
- Ponteiro: um clique na camada escura fecha o diálogo. Um clique que começa dentro do diálogo e termina na camada escura (a pessoa seleciona texto) não fecha. A página atrás não rola.
- Leitor de tela: o diálogo tem `role="dialog"`, `aria-modal="true"` e `aria-labelledby` com o id do título dele.
- Em uma tela com menos de 768 pixels de largura o diálogo é uma folha na parte de baixo da tela, com no máximo 92% da altura dela.
- Elemento principal: o `<div role="dialog">`. `className`, todas as outras props e `ref` vão para ele. Esta é uma exceção a "className vai no elemento mais externo": o elemento mais externo é a camada escura. As partes têm `data-slot`: `backdrop`, `handle`, `header`, `title`, `actions`, `body`.
- O diálogo é renderizado em `<body>` (um portal), então ele não renderiza nada no servidor.
- Com `open={false}` nada é renderizado, no servidor e no navegador: `<Modal open={isOpen} title="New client" onClose={() => setIsOpen(false)}>` é o mesmo que renderizar o Modal só enquanto `isOpen` é true.
- A lista `modalSizes` e os tipos `ModalProps` e `ModalSize` são exportados.
- É um Client Component. `onClose` é uma função, então o arquivo do app que renderiza um Modal também é um Client Component. `title`, `actions` e `children` podem ser elementos que um Server Component criou.

### `Sheet`

```tsx
"use client";
import { useState } from "react";
import { Button, Sheet } from "@toraline.tech/ui";

export function ItemOptions() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setIsOpen(true)}>Options</Button>
      {isOpen ? (
        <Sheet title="Item options" onClose={() => setIsOpen(false)}>
          ...
        </Sheet>
      ) : null}
    </>
  );
}
```

Um painel que sobe da parte de baixo de um celular, para menus, opções e formulários curtos. A partir de 768 pixels (o breakpoint `md`) ele é um diálogo no meio da tela, com no máximo 512 pixels de largura; no celular ele tem a largura da tela. O app renderiza o Sheet enquanto ele está aberto, ou o mantém na árvore e o mostra com a prop `open`, como no Modal.

| Prop | Valores | Significado |
|---|---|---|
| `open` | `true` (padrão), `false` | `false`: o Sheet não renderiza nada, não move o foco e não trava a rolagem da página |
| `title` | Texto ou elementos. Obrigatório | O título do painel. Ele também é o nome do painel para um leitor de tela |
| `hideTitle` | `true`, `false` (padrão) | `true`: o título não é mostrado, e um leitor de tela ainda o lê. Para um painel cujo conteúdo começa pelo assunto dele, por exemplo as opções de um item. O botão de fechar então flutua no canto superior direito, sobre a primeira linha do conteúdo, e a primeira linha deixa uns 48 pixels livres à direita |
| `onClose` | Uma função. Obrigatório | Chamada quando a pessoa fecha o painel: o botão com o xis, a tecla Escape, um toque na camada escura, ou um deslize para baixo na alça |
| `children` | Elementos | O conteúdo. Ele não tem espaço nas laterais, então as linhas de um menu encostam nas bordas do painel |
| `actions` | Elementos | Botões ou links ao lado do título, antes do botão que fecha |
| `footer` | Elementos | Fica na parte de baixo do painel, fora da parte que rola, por exemplo os botões de um formulário curto |
| `closeLabel` | Texto. Quando falta: `"Close"` | O nome do botão que fecha, para um leitor de tela |
| `fallbackFocus` | Um ref para um elemento | Para onde o foco vai quando o painel fecha e o elemento que o abriu saiu da página |

- Foco: quando o painel abre, o foco vai para o elemento dentro dele que tem o atributo `data-overlay-autofocus`, ou para o próprio painel. Quando ele fecha, o foco volta para o elemento que o tinha antes, ou para `fallbackFocus` quando esse elemento saiu da página.
- Teclado: Tab e Shift+Tab ficam dentro do painel. Escape fecha o painel. Com vários overlays abertos, Escape fecha só o mais novo.
- Ponteiro e toque: um toque na camada escura fecha o painel. No celular, um deslize para baixo na alça fecha o painel quando ele move o painel 80 pixels ou mais, ou quando é rápido; um deslize mais curto e lento devolve o painel ao lugar. A página atrás não rola.
- Movimento: o painel sobe ao abrir só quando a pessoa não pediu ao sistema menos movimento (`motion-safe:`).
- O painel tem no máximo 92% da altura da tela: o cabeçalho e o rodapé ficam no lugar e o corpo rola. O corpo, ou o rodapé quando existe, deixa espaço para a área segura da parte de baixo de um celular (`env(safe-area-inset-bottom)`).
- Leitor de tela: o painel tem `role="dialog"`, `aria-modal="true"` e `aria-labelledby` com o id do título dele. A alça é decoração: o botão com o xis é o jeito de fechar com um leitor de tela.
- Elemento principal: o `<div role="dialog">`. `className`, todas as outras props e `ref` vão para ele. As partes têm `data-slot`: `backdrop`, `handle`, `header`, `title`, `actions`, `body`, `footer`.
- Sheet ou Modal: o Modal também é uma folha no celular, para uma tarefa que precisa de toda a atenção (um formulário com vários campos). O Sheet é para um menu ou uma escolha curta: ele fica no meio de uma tela de desktop, fecha com um deslize, e o corpo dele não tem espaço nas laterais.
- O painel é renderizado em `<body>` (um portal), então ele não renderiza nada no servidor.
- O tipo `SheetProps` é exportado.
- É um Client Component. `onClose` é uma função, então o arquivo do app que renderiza um Sheet também é um Client Component.

### `Drawer`

```tsx
"use client";
import { Button, Drawer } from "@toraline.tech/ui";

{isOpen ? (
  <Drawer
    title="Order 12"
    onClose={close}
    footer={
      <Button type="submit" form="order-form">
        Save
      </Button>
    }
  >
    <form id="order-form">...</form>
  </Drawer>
) : null}
```

Um painel em um lado da tela (o direito por padrão, ou o esquerdo) que deixa a página ao lado dele visível e utilizável, por exemplo os detalhes da linha que a pessoa escolheu em uma lista. O app renderiza o Drawer enquanto ele está aberto, e para de renderizá-lo em `onClose`.

| Prop | Valores | Significado |
|---|---|---|
| `title` | Texto ou elementos. Obrigatório | O título do painel. Ele também é o nome do painel para um leitor de tela |
| `onClose` | Uma função. Obrigatório | Chamada quando a pessoa fecha o painel: o botão com o xis ou a tecla Escape |
| `children` | Elementos | O conteúdo. Ele rola; o cabeçalho e o rodapé ficam no lugar |
| `footer` | Elementos | Fica na parte de baixo do painel, fora da parte que rola. O conteúdo dele é alinhado à direita |
| `actions` | Elementos | Botões ou links ao lado do título, antes do botão que fecha |
| `wide` | `true`, `false` (padrão) | `true`: o painel tem no máximo 896 pixels de largura, para um formulário com uma tabela. `false`: 512 pixels |
| `side` | `"right"` (padrão), `"left"` | O lado da janela de onde o painel abre. A partir de 768 pixels os cantos arredondados ficam no lado voltado para a página. O lado é o mesmo em uma página da direita para a esquerda |
| `closeLabel` | Texto. Quando falta: `"Close"` | O nome do botão que fecha, para um leitor de tela |
| `discardConfirmation` | `{ title, description, discardLabel, keepEditingLabel }` | Os 4 textos da pergunta antes de as alterações não salvas serem perdidas. Quando falta: o painel nunca pergunta. Veja [`DiscardConfirmation`](#discardconfirmation) |

- Foco: quando o painel abre, o foco vai para o elemento dentro dele que tem o atributo `data-overlay-autofocus`, ou para o próprio painel. Quando ele fecha, o foco volta para o elemento que o tinha antes.
- Teclado: Tab e Shift+Tab ficam dentro do painel enquanto o foco está nele; depois do último elemento (no rodapé) vem o primeiro. Escape fecha o painel. Com vários overlays abertos, Escape fecha só o mais novo.
- Ponteiro: o painel não tem camada escura. A pessoa ainda pode clicar na página ao lado dele, e o foco então fica onde ela clicou.
- Leitor de tela: o painel tem `role="dialog"`, `aria-modal="false"` (`"true"` no celular) e `aria-labelledby` com o id do título dele.
- Um conteúdo sem nenhum ponto de parada (só texto) entra ele mesmo na ordem do Tab, para que uma pessoa que usa o teclado possa rolá-lo.
- Enquanto o painel está aberto, `<body>` tem o atributo `data-drawer-open` com o valor `narrow` ou `wide`, e o atributo `data-drawer-side` com o valor `right` ou `left`. A biblioteca não adiciona nenhum estilo para ele. Um app que quer que a página abra espaço escreve a sua própria regra, como o Intraweb faz: `body[data-drawer-open="narrow"] main { padding-right: 34rem; }`.
- Em uma tela com menos de 768 pixels de largura o painel é 56 pixels mais estreito que a tela, dos dois lados: a página continua visível do outro lado, atrás de uma camada escura (`bg-overlay`). Um toque na camada fecha o painel, e pergunta antes com `discardConfirmation`. Ali a página de trás não pode ser usada, então o painel se comporta como um [`Modal`](#modal): `aria-modal="true"`, e o foco fica dentro. A partir de 768 pixels é como antes: sem camada, e a página ao lado continua utilizável.
- A lista `drawerSides` e os tipos `DrawerProps` e `DrawerSide` são exportados.
- Elemento principal: o `<div role="dialog">`, que também é o elemento mais externo. `className`, todas as outras props e `ref` vão para ele. As partes têm `data-slot`: `header`, `title`, `actions`, `body`, `footer`.
- O painel é renderizado em `<body>` (um portal), então ele não renderiza nada no servidor.
- É um Client Component. `onClose` é uma função, então o arquivo do app que renderiza um Drawer também é um Client Component.

### `DiscardConfirmation`

```tsx
const discardTexts = {
  title: "Discard the changes?",
  description: "You typed something that is not saved yet. If you leave now, these changes are lost.",
  discardLabel: "Discard",
  keepEditingLabel: "Keep editing",
};

// Modal and Drawer show the question by themselves:
<Drawer title="Order 12" discardConfirmation={discardTexts} onClose={close}>
  <form>...</form>
</Drawer>

// An app shows it itself for another case:
{isAsking ? <DiscardConfirmation {...discardTexts} onDiscard={leave} onKeepEditing={stay} /> : null}
```

A pergunta que a pessoa recebe antes de algo que ela digitou ser perdido. A biblioteca não tem texto próprio: os 4 textos são props obrigatórias.

| Prop | Valores | Significado |
|---|---|---|
| `title` | Texto ou elementos. Obrigatório | A pergunta. Ela é o nome do diálogo para um leitor de tela |
| `description` | Texto ou elementos. Obrigatório | O que acontece. Um leitor de tela a diz depois do título |
| `discardLabel` | Texto ou elementos. Obrigatório | O texto do botão que perde as alterações |
| `keepEditingLabel` | Texto ou elementos. Obrigatório | O texto do botão que volta para o formulário |
| `onDiscard` | Uma função. Obrigatório | Chamada quando a pessoa escolhe perder as alterações |
| `onKeepEditing` | Uma função. Obrigatório | Chamada quando a pessoa escolhe continuar editando, com o botão ou com Escape |

- Foco: o foco vai para o botão que continua a edição, a escolha segura. Quando a pergunta fecha, o foco volta para o elemento que o tinha antes.
- Teclado: Tab e Shift+Tab ficam dentro da pergunta. Escape significa "continuar editando".
- Ponteiro: um clique na camada escura não faz nada. A pessoa precisa escolher.
- Leitor de tela: `role="alertdialog"`, `aria-modal="true"`, `aria-labelledby` (o título) e `aria-describedby` (a descrição).
- `className`, todas as outras props e `ref` vão para o `<div role="alertdialog">`. As partes têm `data-slot`: `backdrop`, `title`, `description`, `buttons`.
- Em um Modal ou um Drawer com `discardConfirmation`:
  - Uma pessoa que digitou em um campo dentro dele (um evento `input` ou `change`) e não enviou o formulário (um evento `submit`) recebe a pergunta antes de ele fechar: o botão com o xis, Escape, ou a camada escura do Modal.
  - Um clique na página ao lado de um Drawer é interrompido e pergunta primeiro. Depois de "descartar", o mesmo clique é feito de novo.
  - O navegador pergunta antes de a página ser deixada ou carregada de novo.
  - Um campo com o atributo `data-overlay-ignore-dirty`, ou dentro de um elemento com ele, não conta como uma alteração, por exemplo um campo de busca.
- O tipo `DiscardConfirmationTexts` são os 4 textos, para um arquivo do app que os guarda uma vez só.
- É um Client Component, e não renderiza nada no servidor.

### `DeleteOverlay`

```tsx
{isOpen ? (
  <DeleteOverlay
    title="Delete"
    cancelLabel="Cancel"
    deleteLabel="Delete"
    pendingLabel="Deleting…"
    closeLabel="Close"
    consequence="Its prices are deleted too."
    pending={isDeleting}
    error={deleteError}
    onDelete={deleteProduct}
    onClose={close}
  >
    Delete the product "Brownie"? This cannot be undone.
  </DeleteOverlay>
) : null}
```

O diálogo que pergunta antes de algo ser excluído. É um [`Modal`](#modal) no tamanho `md`. A biblioteca não tem texto próprio, e ela não exclui: o app exclui, e dá `pending`, `error` e `blocked`.

| Prop | Valores | Significado |
|---|---|---|
| `title` | Texto ou elementos. Obrigatório | O título do diálogo |
| `children` | Texto ou elementos. Obrigatório | A pergunta, com o nome do que é excluído |
| `cancelLabel` | Texto ou elementos. Obrigatório | O texto do botão que volta |
| `deleteLabel` | Texto ou elementos. Obrigatório | O texto do botão que exclui |
| `closeLabel` | Texto. Obrigatório | O nome do botão com o xis, e o texto do botão da tela `blocked` |
| `onDelete` | Uma função. Obrigatório | Chamada quando a pessoa pressiona o botão que exclui |
| `onClose` | Uma função. Obrigatório | Chamada quando a pessoa cancela: o botão, o xis, Escape ou a camada escura |
| `consequence` | Texto ou elementos | O que mais é excluído junto, em uma cor discreta |
| `pending` | `true`, `false` (padrão) | `true` enquanto a exclusão roda: o botão que exclui fica no estado `loading` do Button |
| `pendingLabel` | Texto ou elementos | O texto do botão que exclui enquanto `pending` é `true`. Quando falta: `deleteLabel` |
| `error` | Texto ou elementos | A mensagem quando a exclusão falhou. Ela tem `role="alert"` |
| `blocked` | Elementos | Dê essa prop quando o registro não pode ser excluído: a explicação. Ela substitui a pergunta e os 2 botões, e um botão com o texto de `closeLabel` fecha o diálogo |
| `blockedTitle` | Texto ou elementos | O título enquanto `blocked` é dada. Quando falta: `title` |

- Foco e teclado: as regras do Modal. O foco vai para o botão que cancela, a escolha segura.
- `className`, todas as outras props e `ref` vão para o diálogo, como no Modal. As partes têm `data-slot`: `content`, `question`, `consequence`, `error`, `buttons`.
- É um Client Component, e não renderiza nada no servidor.

### `ActionMenu`

```tsx
"use client";
import { Pencil, Trash2 } from "lucide-react";
import { ActionMenu } from "@toraline.tech/ui";

<ActionMenu
  aria-label="Actions of Ana"
  items={[
    { key: "edit", label: "Edit", icon: Pencil, onSelect: editClient },
    { key: "delete", label: "Delete", icon: Trash2, onSelect: askToDelete, disabled: hasOrders, hint: "Ana has open orders." },
  ]}
/>

<ActionMenu aria-label="Actions of the list" trigger="button" items={items}>
  Actions
</ActionMenu>
```

Um botão que abre um menu de ações, por exemplo as ações de uma linha de uma tabela.

| Prop | Valores | Significado |
|---|---|---|
| `items` | Uma lista de `{ key, label, onSelect, icon, disabled, hint }`. Obrigatório | As ações. `key` é diferente para cada ação. `icon` é um componente de ícone, mostrado antes do texto. `disabled: true` mostra uma ação que não pode ser escolhida, e `hint` diz por quê |
| `aria-label` | Texto. Obrigatório | O nome do botão e do menu para um leitor de tela, por exemplo `"Actions of Ana"` |
| `trigger` | `"icon"` (padrão), `"button"` | O botão que abre o menu. `icon`: um botão pequeno com 3 pontos. `button`: um botão secundário pequeno com um texto e uma seta |
| `children` | Texto ou elementos | O texto do botão, para o trigger `button`. Comece `aria-label` com esse texto, para que uma pessoa que controla o dispositivo com a voz possa dizer o que ela vê |
| `disabled` | O atributo HTML | Desabilita o botão |
| `sheetTitle` | Texto | O título visível da Sheet em um celular, por exemplo `"Collection options"`. Quando falta, o título da Sheet é `aria-label`, lido por um leitor de tela e não mostrado |

- O menu abre abaixo do botão, com as bordas direitas alinhadas. Ele abre acima quando não há espaço abaixo, e mantém 8 pixels até as bordas esquerda e direita da janela. Ele segue o botão quando a página rola. Ele é renderizado em `<body>` (um portal), então uma tabela ou um Drawer que rola não o corta.
- Teclado, no botão: Enter, Espaço e Seta para baixo abrem o menu com o foco na primeira ação. Seta para cima abre o menu com o foco na última ação.
- Teclado, no menu: as setas para cima e para baixo movem entre as ações, e dão a volta. Home vai para a primeira ação, End para a última. Uma letra vai para a próxima ação que começa com ela. Enter e Espaço escolhem a ação, fecham o menu e devolvem o foco ao botão. Escape fecha o menu e devolve o foco. Tab fecha o menu e move o foco para o elemento depois do botão.
- Um clique fora do menu fecha o menu.
- Em um celular, um toque no botão (ou a seta para baixo ou para cima) abre uma [`Sheet`](#sheet) no lugar do menu. A largura é lida no toque: abaixo de 768 pixels, a Sheet; a partir de 768 pixels, o menu. A página é a mesma no servidor e no navegador. A Sheet tem uma linha por ação, um [`ListItem`](#listitem) do tamanho `"sm"` (48 pixels de altura) sem seta, com o ícone em uma caixa de 32 pixels. Uma ação desabilitada é um botão com `aria-disabled="true"` que não faz nada: ela tem metade da opacidade, pode receber o foco e mostra seu `hint` como segunda linha. Sem `sheetTitle`, a lista começa 48 pixels mais abaixo, sob o botão de fechar. Um toque em uma linha fecha a Sheet, devolve o foco ao botão e chama `onSelect`. A Sheet é um diálogo: Tab fica dentro dela, Escape e um toque na camada escura fecham ela. As linhas são botões simples, não um `role="menu"`. Em um celular o botão tem `aria-haspopup="dialog"`; o servidor renderiza `"menu"`, e o navegador corrige depois de começar.
- Uma ação com `disabled: true` tem `aria-disabled="true"` e metade da sua opacidade. Ela pode receber o foco com as teclas de seta, então um leitor de tela diz a ação e o `hint` dela. Escolher essa ação não faz nada.
- Dentro de um Modal ou de um Drawer: Escape fecha só o menu, e um clique em uma ação não é um clique "atrás" do overlay.
- Leitor de tela: o botão tem `aria-haspopup="menu"` e `aria-expanded`. O menu tem o role `menu` e o nome de `aria-label`, e cada ação o role `menuitem`.
- Sem nenhuma ação em `items`, o componente não renderiza nada.
- Elemento nativo principal: o `<button>` que abre o menu. `className`, todas as outras props e `ref` vão para ele. As partes têm `data-slot`: `trigger`, `arrow`, `menu`, `item`, e na Sheet `sheet`, `sheet-list`, `sheet-item`.
- O menu é o mesmo código do menu do SplitButton (`src/shared/menu/Menu.tsx`): a mesma aparência e as mesmas teclas.
- A lista `actionMenuTriggers` e os tipos `ActionMenuProps`, `ActionMenuItem` e `ActionMenuTrigger` são exportados.
- É um Client Component. As ações são funções e os ícones são componentes, então o arquivo do app que dá `items` também é um Client Component.

### `Popover`

```tsx
import { Popover } from "@toraline.tech/ui";

<Popover label="Columns" align="right" panelClassName="w-64">
  <ColumnList />
</Popover>

// With a button that closes the panel ("children" is a function, so this file is a Client Component):
<Popover label="Filters">
  {(close) => <FilterForm onApply={close} />}
</Popover>
```

Um botão com um painel flutuante abaixo dele, por exemplo a lista de colunas de uma tabela ou os filtros dela.

| Prop | Valores | Significado |
|---|---|---|
| `label` | Texto ou elementos. Obrigatório | O texto do botão que abre o painel |
| `children` | Elementos, ou uma função `(close) => elements`. Obrigatório | O conteúdo do painel. A forma de função recebe `close`, para um painel com um botão que o fecha |
| `align` | `"left"` (padrão), `"right"` | Quais bordas do botão e do painel ficam alinhadas |
| `panelClassName` | Classes | Classes para o painel, por exemplo a largura dele. Elas vêm depois das classes da biblioteca |
| `aria-label` | Texto | O nome do botão quando `label` não é texto simples |
| `disabled` | O atributo HTML | Desabilita o botão |

- O botão é um Button secundário no tamanho `md`.
- Ponteiro: um clique no botão abre o painel, e um segundo clique o fecha. Um clique fora do botão e do painel fecha o painel.
- Teclado: Enter e Espaço no botão abrem e fecham o painel. O painel vem logo depois do botão na página, então Tab vai do botão para dentro dele. Escape, com o foco no botão ou dentro do painel, fecha o painel e dá o foco ao botão. Escape não chega a um Modal ou a um Drawer em que o Popover está.
- Foco quando o painel abre: um elemento dentro do painel com `autoFocus` recebe o foco, por exemplo um campo de busca: `<Popover label="Choose an item"><TextInput autoFocus aria-label="Search" /></Popover>`. Sem um elemento assim, o foco fica no botão. Desde a versão 0.3.1; antes dela, `autoFocus` dentro do painel não fazia nada.
- O painel abre 8 pixels abaixo do botão. Ele abre acima quando não há espaço abaixo, e mantém 8 pixels até as bordas esquerda e direita da janela.
- Leitor de tela: o botão tem `aria-expanded`, e `aria-controls` com o id do painel enquanto ele está aberto.
- Elemento nativo principal: o `<button>`. Todas as outras props e `ref` vão para ele. `className` vai para o elemento mais externo, um `<div>` que contém o botão e o painel. As partes têm `data-slot`: `trigger`, `panel`.
- A lista `popoverAligns` e os tipos `PopoverProps` e `PopoverAlign` são exportados.
- É um Client Component. Um Server Component pode renderizá-lo quando `label` e `children` são texto ou elementos. `children` como função, e `onClick`, precisam de um arquivo Client Component no app.

### `Tooltip`

```tsx
import { Settings } from "lucide-react";
import { IconButton, Tooltip } from "@toraline.tech/ui";

<Tooltip label="Settings of the shop" side="top">
  <IconButton icon={Settings} aria-label="Settings" />
</Tooltip>
```

Um rótulo pequeno ao lado de um elemento, mostrado enquanto o ponteiro está sobre o elemento e enquanto ele tem o foco do teclado.

| Prop | Valores | Significado |
|---|---|---|
| `label` | Texto ou elementos. Obrigatório | O texto do tooltip |
| `children` | Um elemento que pode receber o foco. Obrigatório | O elemento ao qual o tooltip pertence, por exemplo um botão ou um link |
| `side` | `"right"` (padrão), `"top"` | O lado do elemento em que o tooltip é mostrado: 12 pixels à direita dele, ou 8 pixels acima dele, centralizado |

- Mostrado por CSS: enquanto o ponteiro está sobre o elemento ou sobre o tooltip, e enquanto o elemento tem o foco do teclado (`:focus-visible`). Um clique com o mouse não o mantém mostrado depois que o ponteiro sai.
- Leitor de tela: o tooltip tem `role="tooltip"`, e o elemento recebe `aria-describedby` com o id dele. Assim o texto é dito depois do nome do elemento, também enquanto o tooltip está escondido. Quando o elemento tem um `aria-label` com exatamente o texto de `label`, ele não é ligado, para que o texto não seja dito duas vezes.
- Teclado: Escape esconde o tooltip até que o ponteiro ou o foco saia do elemento e volte. Esse Escape não fecha um Modal ou um Drawer em que o elemento está.
- Ponteiro: o ponteiro pode ir do elemento para o tooltip sem escondê-lo.
- Quando o lado não tem espaço na janela, o tooltip é mostrado no lado oposto (`left`, `bottom`). Quando o lugar centralizado dele sairia da janela, ele é movido ao longo do elemento para manter 8 pixels até a borda.
- O tooltip fica dentro do `<span>` em volta do elemento. Um elemento em volta dele que esconde o que sai dele (`overflow: hidden`) corta o tooltip.
- `className`, todas as outras props e `ref` vão para o elemento mais externo, um `<span>` com `inline-flex`. O tooltip tem `data-slot="tooltip"`, e o `<span>` tem `data-side` com o lado em que o tooltip está.
- Um tooltip não substitui um nome: um elemento só com um ícone ainda precisa de `aria-label`. Não coloque um link ou um botão dentro de `label`.
- A lista `tooltipSides` e os tipos `TooltipProps` e `TooltipSide` são exportados.
- É um Client Component. Um Server Component pode renderizá-lo: `label` e `children` são texto e elementos.

## Os componentes de dados (fase 10)

Eles vêm de `@toraline.tech/ui`, como os componentes acima, e seguem as mesmas regras. A rota `/data` de [`apps/playground`](../../apps/playground/README.md) mostra esses componentes.

### `DataTable`, `Tr`, `Th`, `Td`, `ActionsTh`, `DataTableMessage`

Uma tabela de dados dentro de um card. É uma `<table>` de verdade: o próprio app escreve `<thead>`, `<tbody>` e `<tfoot>`, com as partes da biblioteca dentro.

```tsx
import { Pencil } from "lucide-react";
import { ActionsTh, DataTable, DataTableMessage, IconButton, Td, Th, Tr } from "@toraline.tech/ui";

<DataTable caption="Orders">
  <thead>
    <tr>
      <Th>Client</Th>
      <Th align="right">Total</Th>
      <ActionsTh />
    </tr>
  </thead>
  <tbody>
    {orders.length === 0 ? <DataTableMessage colSpan={3}>No orders yet.</DataTableMessage> : null}
    {orders.map((order) => (
      <Tr key={order.id} hoverable selected={order.id === openOrderId}>
        <Td>{order.client}</Td>
        <Td align="right">{order.total}</Td>
        <Td className="w-12" align="right">
          <IconButton icon={Pencil} size="sm" aria-label={`Edit the order of ${order.client}`} />
        </Td>
      </Tr>
    ))}
  </tbody>
</DataTable>
```

| Parte | Prop | Valores | Significado |
|---|---|---|---|
| `DataTable` | `caption` | Texto ou elementos | O nome da tabela. Um leitor de tela o diz; ele não é mostrado. A tabela precisa de `caption`, `aria-label` ou `aria-labelledby`: o TypeScript recusa uma tabela sem nenhum deles |
| `DataTable` | `stackOnMobile` | `true`, `false` (padrão) | `true`: em uma tela com menos de 768 pixels de largura, cada linha é um bloco, e cada célula é uma linha de texto com o nome da sua coluna à esquerda. Cada `Td` então precisa do atributo `data-label` com o nome da sua coluna. Uma célula sem `data-label` (a célula dos botões) fica em uma linha própria |
| `Tr` | `selected` | `true`, `false` (padrão) | A linha do registro que está aberto, por exemplo em um painel ao lado da tabela. A linha recebe `aria-current="true"`, o fundo `bg-selected` e uma linha na cor da marca à esquerda |
| `Tr` | `hoverable` | `true`, `false` (padrão) | A linha tem um fundo discreto enquanto o ponteiro está sobre ela |
| `Th` | `align` | `"left"`, `"center"`, `"right"` | O lado para o qual o conteúdo é alinhado. Quando falta: a esquerda |
| `Th` | `scope` | `"col"` (padrão), `"row"`, `"colgroup"`, `"rowgroup"` | O atributo HTML: o que a célula de cabeçalho nomeia |
| `Td` | `align` | `"left"`, `"center"`, `"right"` | O lado para o qual o conteúdo é alinhado. `right` é para números: ele também dá a todo dígito a mesma largura (`tabular-nums`), então os números de uma coluna ficam alinhados |
| `ActionsTh` | `label` | Texto. Padrão `"Actions"` | O nome da coluna dos botões de cada linha. Só um leitor de tela o diz |
| `DataTableMessage` | `colSpan` | Um número. Obrigatório | O número de colunas da tabela. A parte é uma linha com uma mensagem da largura da tabela: uma tabela sem linhas, ou uma tabela cujas linhas estão carregando |

- As classes são as do DataTable do app Intraweb (`components/ui/data-table.tsx`). A aparência foi comparada com a do Intraweb nos dois temas.
- Elemento nativo principal: a `<table>`. Todas as outras props e `ref` vão para ela. `className` vai para a caixa em volta da tabela (`data-slot="box"`), que é o card.
- Cada parte (`Tr`, `Th`, `Td`) dá `className`, todas as outras props e `ref` ao seu próprio elemento. Um `<tr>` simples também funciona. `DataTableMessage` dá essas props ao `<td>` dele.
- Uma tabela mais larga que a sua caixa rola para os lados. Enquanto ela é mais larga, a caixa pode receber o foco do teclado (`tabindex="0"`), então as teclas de seta a rolam, e ela tem `role="group"` e o nome da tabela. Uma tabela que cabe não adiciona nenhuma parada para a tecla Tab.
- Uma tabela cujas linhas estão carregando: dê `aria-busy="true"` ao `DataTable` e o texto em um `DataTableMessage`.
- Uma linha de rodapé é um `<tfoot>` com classes do app, por exemplo `<tr className="bg-subtle font-medium">` e `<Td className="border-t text-strong">`.
- A lista `tableCellAlignments` e os tipos `DataTableProps`, `TrProps`, `ThProps`, `TdProps`, `ActionsThProps`, `DataTableMessageProps` e `TableCellAlignment` são exportados.
- Eles não têm `"use client"`: eles também renderizam em um Server Component. Só a caixa em volta da tabela roda no navegador, para medir a largura dela.

### `DataGrid`

Uma tabela de registros com um campo de busca, uma ordenação e um filtro por coluna, páginas, uma seleção com ações para as linhas selecionadas, uma linha de rodapé com totais, e grupos de linhas. O app entrega todos os registros; o grid busca, filtra, ordena e divide os registros em páginas no navegador. Ele não carrega dados. Cada recurso é ligado pela sua prop ou por um campo de uma coluna.

```tsx
"use client";

import { DataGrid } from "@toraline.tech/ui";
import type { DataGridColumn } from "@toraline.tech/ui";

const columns: DataGridColumn<Product>[] = [
  {
    id: "name",
    header: "Product",
    cell: (product) => product.name,
    sortValue: (product) => product.name,
    searchValue: (product) => product.name,
  },
  {
    id: "stock",
    header: "Stock",
    align: "right",
    cell: (product) => product.stock,
    sortValue: (product) => product.stock,
    footer: (rows) => rows.reduce((sum, product) => sum + product.stock, 0),
  },
];

<DataGrid
  caption="Products"
  columns={columns}
  rows={products}
  getRowKey={(product) => product.id}
  getRowLabel={(product) => product.name}
  search={{ placeholder: "Search the products" }}
  pageSize={25}
  rowActions={(product) => <IconButton icon={Pencil} size="sm" aria-label={`Edit ${product.name}`} />}
/>
```

| Prop | Valores | Significado |
|---|---|---|
| `caption` | Texto. Obrigatória | O nome da tabela. Um leitor de tela o lê; ele não é mostrado |
| `columns` | Uma lista de colunas. Obrigatória | Veja a tabela de uma coluna abaixo |
| `rows` | Uma lista de registros. Obrigatória | Todos os registros, não uma página deles |
| `getRowKey` | Uma função. Obrigatória | Um valor que nenhum outro registro tem, por exemplo o id dele |
| `getRowLabel` | Uma função. Obrigatória | O nome do registro para um leitor de tela, por exemplo no nome do checkbox dele |
| `search` | `{ placeholder }` | Liga o campo de busca. Ele procura nas colunas com `searchValue`, sem diferença para letras maiúsculas e acentos |
| `toolbar` | Elementos | Os filtros e os botões da tela, mostrados acima da tabela, depois do campo de busca |
| `pageSize` | Um número | Liga as páginas: o número de linhas de uma página até a pessoa escolher outro |
| `pageSizeOptions` | Uma lista de números. Padrão `10, 25, 50, 100` | Os números que uma pessoa pode escolher. `pageSize` é adicionado quando não está na lista |
| `selection` | `{ actions: (rows, clear) => elements }` | Liga um checkbox em cada linha e um no cabeçalho, que seleciona todas as linhas que a busca encontrou. Enquanto uma linha está selecionada, uma barra mostra o número de linhas selecionadas e o que `actions` retorna. `clear()` limpa a seleção |
| `onSaveCell` | Uma função `(row, columnId, value) => Promise` | Salva uma célula de uma coluna com `editOnClick`. Veja [Editar uma célula no lugar](#editar-uma-célula-no-lugar) |
| `onSaveRow` | Uma função `(row, changes) => Promise` | Liga o modo "Edit table", e salva uma linha alterada. Veja [O modo que edita a tabela](#o-modo-que-edita-a-tabela) |
| `getSaveErrorMessage` | Uma função `(error) => text` | O texto para um erro com que `onSaveCell` ou `onSaveRow` foi rejeitada. Quando falta: a mensagem de um `Error`, ou `labels.saveFailed` |
| `columnsMenu` | `true`, `false` (padrão) | Liga o menu "Columns", onde uma pessoa esconde e mostra as colunas. Veja [O menu das colunas](#o-menu-das-colunas) |
| `hiddenColumns` | Uma lista de ids de colunas | As colunas escondidas, quando o app guarda a escolha. Quando falta: o grid a guarda, e começa com as colunas que têm `defaultHidden` escondidas |
| `onHiddenColumnsChange` | Uma função | Chamada com a lista dos ids das colunas escondidas depois que uma pessoa muda as colunas no menu |
| `rowActions` | Uma função | Os botões da última coluna de uma linha |
| `isRowSelected` | Uma função | `true` para o registro que está aberto, por exemplo em um painel ao lado do grid. A linha dele recebe `aria-current="true"` |
| `renderExpanded` | Uma função | Conteúdo mostrado em uma linha própria abaixo da linha de um registro. `null`: nenhuma linha extra |
| `rowProps` | Uma função | Props para o `<tr>` de uma linha, por exemplo os handlers de um arrasto |
| `renderView` | Uma função `(rows) => elements` | Mostra outra visualização no lugar da tabela. Veja [Outra visualização no lugar da tabela](#outra-visualização-no-lugar-da-tabela) |
| `subRows` | Um objeto | Os itens dentro de cada linha, mostrados por uma seta. Veja [Linhas dentro de uma linha](#linhas-dentro-de-uma-linha) |
| `groups` | Uma lista de `{ key, title, rows, actions, headerProps }` | Mostra as linhas em blocos, cada um com uma linha de cabeçalho: o título dele, o número de linhas dele e os botões dele. Com grupos não há busca, ordenação, filtro, seleção nem páginas |
| `emptyMessage` | Texto ou elementos. Padrão `"No records."` | A mensagem quando `rows` está vazia |
| `loading` | `true`, `false` (padrão) | `true` enquanto os registros carregam: a tabela tem `aria-busy="true"` e mostra o texto de `labels.loading` no lugar das linhas |
| `defaultState` | `{ search, sort, filters, page, pageSize }`, cada um opcional | Com o que o grid começa, por exemplo lido do endereço da página. `sort` é `{ columnId, descending }` ou `null`. `filters` é descrito em [O filtro de uma coluna](#o-filtro-de-uma-coluna) |
| `onStateChange` | Uma função | Chamada com o estado completo depois que uma pessoa muda o texto da busca, a ordenação, um filtro, a página ou o tamanho da página, por exemplo para escrevê-los no endereço da página |
| `locale` | Um idioma, por exemplo `"pt-BR"` | O idioma que ordena os textos de uma ordenação. Quando falta: o idioma do navegador |
| `labels` | Um objeto | Os textos do grid. Cada um que falta tem seu padrão em inglês. Veja abaixo |
| `checkboxComponent` | Um componente | O checkbox de uma linha e do cabeçalho. Quando falta: o `CheckboxControl` desta biblioteca |
| `selectComponent` | Um componente | O campo do tamanho da página. Quando falta: o `Select` desta biblioteca |
| `className` | Classes | Elas vão para o elemento em volta do grid inteiro (`data-slot="data-grid"`) |

Uma coluna (`DataGridColumn<Row>`):

| Campo | Valores | Significado |
|---|---|---|
| `id` | Texto. Obrigatório | Um nome que nenhuma outra coluna tem |
| `header` | Texto. Obrigatório | O texto da célula de cabeçalho, e o nome da coluna em uma linha mostrada como um bloco |
| `cell` | Uma função. Obrigatório | O que a célula mostra para um registro |
| `align` | `"left"`, `"center"`, `"right"` | O lado para o qual o conteúdo é alinhado. `right` é para números |
| `sortValue` | Uma função que retorna um texto, um número ou `null` | Liga a ordenação por esta coluna. Um clique no cabeçalho ordena de forma crescente, um segundo clique de forma decrescente, um terceiro clique remove a ordenação. Um registro com `null` fica sempre no fim. Um texto com um número é ordenado pelo número (`P9` antes de `P10`) |
| `searchValue` | Uma função que retorna um texto | O texto desta coluna em que a busca procura |
| `footer` | Uma função que recebe as linhas depois da busca e dos filtros | O conteúdo da célula de rodapé. A linha de rodapé é mostrada quando uma coluna tem `footer` |
| `required` | `true`, `false` (padrão) | `true`: a coluna é sempre mostrada, e não está no menu "Columns" |
| `defaultHidden` | `true`, `false` (padrão) | `true`: a coluna fica escondida até uma pessoa ligá-la no menu "Columns" |
| `editor` | `{ type, value }`, e `options` para um select | O campo que edita uma célula desta coluna: `"text"`, `"number"`, `"select"` ou `"checkbox"`. Ele é usado por uma célula editada por um clique (`editOnClick`) e pelo modo "Edit table" (`onSaveRow`) |
| `editOnClick` | `true`, `false` (padrão) | `true`: um clique em uma célula desta coluna a edita no lugar. Precisa de `editor` e da prop `onSaveCell` do grid |
| `canEdit` | Uma função | `false` para um registro cuja célula não pode ser editada, por exemplo um registro arquivado |
| `filter` | `{ type: "options", options, value, defaultValues }` ou `{ type: "text", value }` | Liga o filtro desta coluna. Veja [O filtro de uma coluna](#o-filtro-de-uma-coluna) |

Os textos (`labels`), com seus padrões: `actions` (`"Actions"`), `clearFilters` (`"Clear filters"`), `noResults` (`"No results with these filters."`), `loading` (`"Loading…"`), `total` (`"Total"`), `bulkActions` (`"Bulk actions"`), `selectedCount(count)` (`"3 selected"`), `clearSelection` (`"Clear selection"`), `selectAll` (`"Select all"`), `selectRow(rowLabel)` (`"Select Coffee"`), `pagination` (`"Pagination"`), `pageRange(firstRow, lastRow, rowCount)` (`"Showing 1–10 of 34"`), `rowsPerPage` (`"Per page"`), `pageOf(page, pageCount)` (`"1 of 4"`), `previousPage` (`"Previous page"`), `nextPage` (`"Next page"`), `filterColumn(columnHeader, isActive)` (`"Filter Status"`, `"Filter Status (filter on)"`), `filterChoices(columnHeader)` (`"Show Status"`), `filterSelectAll` (`"Select all"`), `filterClear` (`"Clear"`), `filterContains` (`"Contains…"`), `cellLabel(columnHeader, rowLabel)` (`"Price — Coffee"`), `editCell(cellLabel)` (`"Edit Price — Coffee:"`), `saving` (`"Saving…"`), `saveFailed` (`"Could not save."`), `selectPlaceholder` (`"Select…"`), `editTable` (`"Edit table"`), `noChanges` (`"No changes"`), `changedRows(count)` (`"2 rows changed"`), `cancelEditing` (`"Cancel"`), `saveChanges(count)` (`"Save changes (2)"`), `savingChanges` (`"Saving…"`), `rowError(rowLabel, errorMessage)` (`"Coffee: The price is not valid."`), `showSubRows(subRowsLabel, rowLabel, count)` (`"Show options of Milk (3)"`), `hideSubRows(subRowsLabel, rowLabel, count)` (`"Hide options of Milk (3)"`), `subRowsCaption(subRowsLabel, rowLabel)` (`"options of Milk"`), `noSubRows` (`"No items."`), `columns` (`"Columns"`), `visibleColumns` (`"Visible columns"`), `resetColumns` (`"Back to default"`).

Três deles, `selectedCount`, `pageRange` e `pageOf`, podem retornar elementos no lugar de um texto (desde a versão 0.3.1). Um navegador desenha um texto e o mesmo texto dado em pedaços com uma diferença de menos de 0,1 pixel na largura, o que muda as bordas de algumas letras. O Intraweb escreve esses 3 textos em pedaços. Um app que precisa ficar exatamente como o Intraweb era dá os mesmos pedaços:

```tsx
const labels = {
  selectedCount: (count: number) => <>{count} {count === 1 ? "selecionado" : "selecionados"}</>,
  pageRange: (firstRow: number, lastRow: number, rowCount: number) => (
    <>
      Mostrando {firstRow}–{lastRow} de{" "}
      {rowCount}
    </>
  ),
  pageOf: (page: number, pageCount: number) => <>{page} de {pageCount}</>,
};
```

- As classes são as do DataGrid do app Intraweb (`components/ui/data-grid/`). A tabela, o cabeçalho com uma ordenação, as páginas e a barra das linhas selecionadas foram comparados com os do Intraweb nos dois temas.
- A tabela é uma [`DataTable`](#datatable-tr-th-td-actionsth-datatablemessage) com `stackOnMobile`: em uma tela com menos de 768 pixels de largura, cada linha é um bloco. Uma tabela mais larga que a sua caixa rola para os lados.
- Teclado: todo controle é um elemento nativo. Tab passa pelo campo de busca, pelos botões de ordenação, pelos checkboxes, pelos botões das linhas e pelos controles de página; Enter e Espaço pressionam um botão; Espaço marca um checkbox.
- Leitor de tela: a célula de cabeçalho de uma coluna com `sortValue` tem `aria-sort` (`none`, `ascending`, `descending`). A barra das linhas selecionadas é uma região com o nome de `labels.bulkActions`, e a contagem dela é um status. Os controles de página são uma região de navegação. O checkbox do cabeçalho fica "misto" enquanto só uma parte das linhas está selecionada.
- `checkboxComponent` recebe `checked`, `disabled`, `onChange`, `aria-label` e `ref` (tipo `DataGridCheckboxProps`). Ele deve passar `ref` para o seu `<input>`. `selectComponent` recebe `size="sm"`, `className="w-full"`, `value`, `onChange` e filhos `<option>` (tipo `DataGridSelectProps`). A classe deixa o campo com a largura do conteúdo dele: cerca de 74 pixels com os tamanhos 10, 25, 50 e 100, a largura que o Intraweb mostra (desde a versão 0.3.1; antes dela a classe era `w-20`, 80 pixels). Quando eles faltam, o grid usa o `CheckboxControl` e o `Select` da biblioteca.
- Não está na biblioteca, e ainda só no Intraweb: uma célula editada com várias escolhas (o editor `multiselect`). Nenhuma tela do Intraweb o usa.
- A lista `dataGridPageSizes` e os tipos `DataGridProps`, `DataGridColumn`, `DataGridColumnEditor`, `DataGridCellValue`, `DataGridRowChanges`, `DataGridColumnFilter`, `DataGridOption`, `DataGridFilters`, `DataGridFilterValue`, `DataGridGroup`, `DataGridSubRows`, `DataGridSort`, `DataGridState`, `DataGridLabels`, `DataGridCheckboxProps` e `DataGridSelectProps` são exportados.
- É um Client Component, porque guarda estado. As colunas dele têm funções, então o arquivo do app que o usa também é um Client Component. Uma página que é Server Component entrega os registros para esse arquivo.

#### O filtro de uma coluna

Uma coluna com `filter` tem um botão pequeno no seu cabeçalho. Um clique abre um painel com uma lista de escolhas ou um campo de texto. Cada mudança filtra as linhas na hora.

```tsx
const columns: DataGridColumn<Product>[] = [
  {
    id: "name",
    header: "Product",
    cell: (product) => product.name,
    // A text field: the rows whose name has the text.
    filter: { type: "text", value: (product) => product.name },
  },
  {
    id: "status",
    header: "Status",
    cell: (product) => (product.active ? "Active" : "Inactive"),
    // A list of choices. "Active" is checked until a person changes the filter.
    filter: {
      type: "options",
      options: [
        { value: "active", label: "Active" },
        { value: "inactive", label: "Inactive" },
      ],
      value: (product) => (product.active ? "active" : "inactive"),
      defaultValues: ["active"],
    },
  },
];
```

| Campo de `filter` | Valores | Significado |
|---|---|---|
| `type` | `"options"`, `"text"`. Obrigatório | Uma lista de escolhas com um checkbox cada, ou um campo de texto |
| `value` | Uma função. Obrigatório | Para `"text"`: o texto de um registro em que o filtro procura, sem diferença para letras maiúsculas e acentos. Para `"options"`: o valor de um registro, ou uma lista de valores; com uma lista, um valor marcado é suficiente |
| `options` | Uma lista de `{ value, label }`. Obrigatório para `"options"` | As escolhas, na ordem em que são mostradas |
| `defaultValues` | Uma lista de valores. Só para `"options"` | As escolhas que ficam marcadas até uma pessoa mudar o filtro, por exemplo só os registros ativos |

- Sem nenhuma escolha marcada, uma lista de escolhas não filtra nada.
- O estado do grid tem os filtros: `state.filters` é um objeto com uma entrada para cada coluna cujo filtro uma pessoa mudou. A chave é o `id` da coluna. O valor é a lista dos valores marcados, ou o texto. Uma coluna que não está no objeto tem o seu padrão. Uma lista vazia significa que uma pessoa desmarcou os padrões. `defaultState.filters` tem o mesmo formato.
- "Clear filters" é mostrado enquanto o campo de busca tem um texto ou `state.filters` tem uma entrada. Ele esvazia o campo de busca e põe cada filtro de volta no seu padrão. Os padrões de uma coluna não contam como uma mudança.
- O botão do cabeçalho tem as cores da marca e `data-active` enquanto o filtro dele esconde linhas, e o nome dele termina com o texto de `labels.filterColumn(header, true)`.
- Teclado: Enter ou Espaço no botão abre o painel, e o foco vai para o primeiro controle dele. Tab e Shift+Tab ficam dentro do painel. Espaço marca uma escolha. Escape fecha o painel e devolve o foco ao botão; ele não chega a um Modal ou a um Drawer que está abaixo. Um clique fora fecha o painel.
- Leitor de tela: o botão tem `aria-haspopup="dialog"` e `aria-expanded`. O painel é um diálogo com o nome "Filter" e o cabeçalho da coluna. Ele não bloqueia a página.
- O painel é renderizado em `<body>` com [`useAnchoredPanel`](#useanchoredpanel), como o menu do ActionMenu: a caixa da tabela rola e cortaria um painel dentro dela. As escolhas dele são o `Checkbox` da biblioteca e o campo de texto dele é o `TextInput`.
- Um grid com `groups` não mostra filtro.

#### O menu das colunas

`columnsMenu` adiciona o botão "Columns" à direita da barra de ferramentas. Ele abre uma lista com um checkbox para cada coluna que não é `required`. Uma coluna com `defaultHidden` começa escondida.

```tsx
const columns: DataGridColumn<Product>[] = [
  { id: "name", header: "Product", required: true, cell: (product) => product.name },
  { id: "category", header: "Category", cell: (product) => product.category },
  { id: "supplier", header: "Supplier", defaultHidden: true, cell: (product) => product.supplier },
];

<DataGrid columnsMenu columns={columns} /* ... */ />
```

- O menu é o [`Popover`](#popover) da biblioteca com um `Checkbox` para cada coluna. Teclado: Enter ou Espaço no botão o abre, Tab vai para os checkboxes, Espaço muda um, Escape o fecha e devolve o foco ao botão.
- O botão "Back to default" é mostrado depois de uma mudança. Ele volta para as colunas com que a tela começa, e o foco vai para o primeiro checkbox.
- Uma coluna escondida não tem cabeçalho, nem célula, nem célula de rodapé. O filtro e a ordenação dela não se aplicam enquanto ela está escondida: uma pessoa não poderia vê-los nem desligá-los.
- Sem coluna para escolher (toda coluna `required`), o botão não é mostrado.
- Sem `columnsMenu`, `defaultHidden` e `hiddenColumns` ainda escondem colunas; um app pode então mostrar o seu próprio controle.

O grid não salva a escolha. Um app que quer lembrar dela passa `hiddenColumns` e salva o que `onHiddenColumnsChange` entrega. Este exemplo a guarda no armazenamento do navegador (`localStorage`). É o arquivo `apps/playground/app/data/grid-parts/SavedColumnsGrid.tsx` deste repositório:

```tsx
"use client";

import { useMemo, useSyncExternalStore } from "react";
import { DataGrid } from "@toraline.tech/ui";

const CHANGE_EVENT = "my-app:hidden-columns-change";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function readHiddenColumns(saved: string | null): string[] | undefined {
  if (saved === null) {
    return undefined;
  }
  try {
    const parsed: unknown = JSON.parse(saved);
    const isListOfTexts = Array.isArray(parsed) && parsed.every((item) => typeof item === "string");
    return isListOfTexts ? (parsed as string[]) : undefined;
  } catch {
    return undefined;
  }
}

export function useSavedHiddenColumns(storageKey: string, defaultHiddenColumns: readonly string[]) {
  // On the server and until the browser takes over the page: null, so the grid shows its default columns.
  const saved = useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(storageKey),
    () => null,
  );
  const hiddenColumns = useMemo(() => readHiddenColumns(saved), [saved]);

  function saveHiddenColumns(nextHiddenColumns: string[]) {
    // Back to the default: nothing is kept, so a column added later follows its "defaultHidden".
    if (nextHiddenColumns.join("\n") === defaultHiddenColumns.join("\n")) {
      window.localStorage.removeItem(storageKey);
    } else {
      window.localStorage.setItem(storageKey, JSON.stringify(nextHiddenColumns));
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return [hiddenColumns, saveHiddenColumns] as const;
}

const defaultHiddenColumns = columns.filter((column) => column.defaultHidden).map((column) => column.id);

export function ProductsGrid({ products }: { products: Product[] }) {
  const [hiddenColumns, saveHiddenColumns] = useSavedHiddenColumns("my-app:columns:products", defaultHiddenColumns);
  return (
    <DataGrid
      /* caption, columns, rows, getRowKey, getRowLabel */
      columnsMenu
      hiddenColumns={hiddenColumns}
      onHiddenColumnsChange={saveHiddenColumns}
    />
  );
}
```

#### Editar uma célula no lugar

Uma coluna com `editor` e `editOnClick` é editada no grid. O grid mostra o campo e os estados; o app salva o valor em `onSaveCell`.

```tsx
const columns: DataGridColumn<Product>[] = [
  {
    id: "name",
    header: "Product",
    cell: (product) => product.name,
    editor: { type: "text", value: (product) => product.name },
    editOnClick: canEdit,
  },
  {
    id: "price",
    header: "Price",
    align: "right",
    cell: (product) => formatMoney(product.price),
    // The value is the text a person typed. The app reads the number when it saves.
    editor: { type: "number", value: (product) => decimalToInput(product.price) },
    editOnClick: canEdit,
    canEdit: (product) => !product.archived,
  },
  {
    id: "status",
    header: "Status",
    cell: (product) => (product.active ? "Active" : "Inactive"),
    editor: {
      type: "select",
      value: (product) => (product.active ? "active" : "inactive"),
      options: [
        { value: "active", label: "Active" },
        { value: "inactive", label: "Inactive" },
      ],
    },
    editOnClick: canEdit,
  },
];

<DataGrid
  /* caption, columns, rows, getRowKey, getRowLabel */
  onSaveCell={async (product, columnId, value) => {
    // A promise that is rejected leaves the field open with the error text.
    await api.updateProduct(product.id, { [columnId]: value });
  }}
  getSaveErrorMessage={(error) => apiErrorText(error)}
/>
```

| `editor.type` | O campo | O valor entregue a `onSaveCell` |
|---|---|---|
| `"text"` | [`TextInput`](#textinput), tamanho `sm` | O texto |
| `"number"` | [`DecimalInput`](#decimalinput), tamanho `sm`, alinhado à direita | O texto que uma pessoa digitou, com uma vírgula ou um ponto. O app lê o número, por exemplo com `parseDecimalInput` |
| `"select"` | [`Select`](#select), tamanho `sm`, com as escolhas de `options` | O `value` da escolha |
| `"checkbox"` | [`CheckboxControl`](#checkbox-e-checkboxcontrol) | `true` ou `false` |

- Em repouso a célula é um botão com o conteúdo da célula. O ponteiro sobre ela, ou o foco do teclado, mostra um fundo discreto e um lápis. Um clique, Enter ou Espaço mostra o campo, com o foco.
- Um texto e um número são salvos com Enter, e quando o foco sai do campo. Um select é salvo quando uma escolha é feita. Um checkbox é sempre mostrado e é salvo quando é alterado.
- Escape desiste da mudança e devolve o foco à célula. Ele não chega a um Modal ou a um Drawer que está abaixo do grid.
- Um valor que não mudou não é salvo.
- Um campo cujo valor é diferente do valor salvo tem uma borda laranja e um fundo laranja discreto, e `data-changed="true"`.
- Pendente: enquanto a promise de `onSaveCell` não é concluída, o campo fica desabilitado, a célula tem `aria-busy="true"`, e o texto de `labels.saving` é mostrado abaixo do campo como um status.
- Salvo: o campo fecha. Depois de Enter, o foco volta para o botão da célula. O app entrega os novos registros em `rows`, então a célula mostra o novo valor.
- Erro: quando a promise é rejeitada, o campo fica aberto com o valor que uma pessoa digitou. O texto do erro fica abaixo dele, como um alerta, e é a descrição do campo (`aria-describedby`, com `aria-invalid="true"`). Depois de Enter, o campo tem o foco de novo. O texto é o que `getSaveErrorMessage(error)` retorna; sem essa prop é a mensagem do `Error`, ou `labels.saveFailed`.
- Leitor de tela: o botão de uma célula tem o nome "Edit", a coluna, o registro e o conteúdo da célula (`labels.editCell`, `labels.cellLabel`). O campo tem o nome da coluna e do registro.
- `editOnClick` é um valor verdadeiro ou falso, então um app passa ali a permissão da pessoa (`editOnClick: canEdit`). `canEdit(row)` recusa registros individuais.
- Um select cujo registro tem um valor que não é uma das escolhas mostra o texto de `labels.selectPlaceholder`, para que a primeira escolha não pareça ser o valor.
- Não construído: um campo com várias escolhas (o `multiselect` do Intraweb, que nenhuma tela do Intraweb usa).

#### O modo que edita a tabela

`onSaveRow` adiciona o botão "Edit table" à direita da barra de ferramentas. Um clique transforma em um campo cada célula de uma coluna com `editor`. Uma pessoa muda as células de quantas linhas quiser, e um botão salva cada linha alterada de uma vez.

```tsx
const columns: DataGridColumn<Category>[] = [
  {
    id: "name",
    header: "Category",
    cell: (category) => category.name,
    editor: { type: "text", value: (category) => category.name },
  },
  {
    id: "isActive",
    header: "Active",
    cell: (category) => (category.isActive ? "Yes" : "No"),
    editor: { type: "checkbox", value: (category) => category.isActive },
  },
];

<DataGrid
  /* caption, columns, rows, getRowKey, getRowLabel */
  onSaveRow={async (category, changes) => {
    // "changes" has only the cells a person changed, by the id of the column: { name: "Drinks" }.
    // A promise that is rejected keeps the row changed, with the error text under it.
    await api.updateCategory(category.id, changes);
  }}
  getSaveErrorMessage={(error) => apiErrorText(error)}
/>
```

- O botão "Edit table" é mostrado quando o grid tem `onSaveRow` e uma coluna tem `editor`. Ele fica desabilitado enquanto `rows` está vazia. Ele não é mostrado acima de [outra visualização](#outra-visualização-no-lugar-da-tabela).
- No modo, a barra de ferramentas mostra um status ("No changes", "2 rows changed"), o botão "Cancel" e o botão "Save changes (2)", que fica desabilitado enquanto nenhuma linha está alterada. O menu das colunas fica escondido.
- Os campos são os de [uma célula editada no lugar](#editar-uma-célula-no-lugar), todos mostrados de uma vez. `editOnClick` não é necessário. `canEdit(row)` recusa registros individuais.
- Um campo alterado tem a borda laranja e `data-changed="true"`. Uma linha com uma célula alterada tem um fundo laranja discreto e `data-changed="true"`. Um valor que é de novo o valor salvo não é uma mudança.
- "Save changes" chama `onSaveRow(row, changes)` uma vez para cada linha alterada, uma depois da outra. `changes` (tipo `DataGridRowChanges`) tem só as células alteradas da linha.
- Pendente: enquanto o app salva, os campos e os 2 botões ficam desabilitados, o botão diz "Saving…", e a tabela tem `aria-busy="true"`.
- Salvo: quando todas as linhas estão salvas, o modo termina e o foco vai para o botão "Edit table". O app entrega os novos registros em `rows`.
- Erro: uma linha cuja promise é rejeitada continua alterada, com os seus valores. O texto do erro fica em uma linha própria abaixo dela, como um alerta: o rótulo do registro e o texto de `getSaveErrorMessage(error)` (sem essa prop: a mensagem do `Error`, ou `labels.saveFailed`). As linhas que foram salvas não estão mais alteradas. O botão conta as linhas que restam e tem o foco.
- "Cancel" desiste de todas as mudanças e termina o modo. O foco vai para o botão "Edit table".
- No modo uma linha não tem botões (`rowActions`), nem checkbox (`selection`), nem conteúdo extra (`renderExpanded`), nem seta (`subRows`), nem props do app (`rowProps`, por exemplo um arrasto). Os botões de um grupo ficam escondidos. A busca, os filtros, a ordenação e as páginas continuam funcionando, e as mudanças de uma linha que não é mostrada são mantidas.
- Teclado: Enter ou Espaço em "Edit table" inicia o modo, e o foco vai para o primeiro campo. Tab vai de campo em campo e depois para os botões. Enter em um campo não faz nada: só o botão salva.
- Um app pode ter os dois: uma coluna com `editOnClick` é editada por um clique fora do modo, e é um campo no modo.

#### Linhas dentro de uma linha

`subRows` dá a cada linha uma seta antes da sua primeira célula. Um clique mostra os itens do registro em uma tabela pequena, em uma linha própria logo abaixo da linha.

```tsx
<DataGrid
  caption="Groups of complements"
  columns={groupColumns}
  rows={groups}
  getRowKey={(group) => group.id}
  getRowLabel={(group) => group.name}
  subRows={{
    label: "options",
    getRows: (group) => group.options,
    columns: optionColumns,
    getRowKey: (option) => option.id,
    getRowLabel: (option) => option.name,
    onSaveCell: (group, option, columnId, value) => api.updateOption(group.id, option.id, { [columnId]: value }),
    rowActions: (group, option) => <IconButton icon={Trash2} size="sm" aria-label={`Remove ${option.name}`} />,
    footer: (group) => <AddOptionForm group={group} />,
    emptyMessage: "No option in this group.",
  }}
/>
```

| Campo de `subRows` | Valores | Significado |
|---|---|---|
| `label` | Texto. Obrigatório | O nome dos itens no plural, por exemplo `"options"`. Ele está no nome da seta e da tabela interna |
| `getRows` | Uma função. Obrigatório | Os itens de um registro |
| `columns` | Uma lista de colunas. Obrigatório | As colunas da tabela interna. De uma coluna, são usados `id`, `header`, `cell`, `align`, `editor`, `editOnClick` e `canEdit` |
| `getRowKey` | Uma função. Obrigatório | Um valor que nenhum outro item do registro tem |
| `getRowLabel` | Uma função. Obrigatório | O nome do item para um leitor de tela |
| `onSaveCell` | Uma função `(row, subRow, columnId, value) => Promise` | Salva uma célula de um item. Funciona como [a edição de uma célula](#editar-uma-célula-no-lugar), com os mesmos estados e o mesmo texto de erro |
| `rowActions` | Uma função `(row, subRow) => elements` | Os botões da última coluna de um item |
| `footer` | Uma função `(row) => elements` | Conteúdo abaixo dos itens, por exemplo um campo que adiciona um item |
| `emptyMessage` | Texto ou elementos. Padrão `labels.noSubRows` | A mensagem de um registro sem nenhum item |

- A seta é um botão com `aria-expanded`, e `aria-controls` enquanto os itens são mostrados. O nome dela é `labels.showSubRows` ou `labels.hideSubRows`, com o número de itens. Enter e Espaço a pressionam, e ela mantém o foco.
- Várias linhas podem estar abertas ao mesmo tempo. O grid guarda quais linhas estão abertas.
- A tabela interna tem o nome de `labels.subRowsCaption`. Quando ela é mais larga que a sua caixa, ela rola para os lados, e a caixa pode receber o foco do teclado.
- Em uma tela com menos de 768 pixels de largura cada item é um bloco e cada célula dele mostra só o seu valor, sem o nome da coluna, como no Intraweb. O cabeçalho da tabela interna fica então escondido dos olhos; um leitor de tela ainda lê o cabeçalho. (A versão 0.3.0 mostrava o nome da coluna antes de cada valor.)
- Os itens não têm busca, nem ordenação, nem filtro, nem menu das colunas.
- O tipo genérico do grid tem uma segunda parte para os itens: `DataGridProps<Row, SubRow>`. O TypeScript a lê de `subRows`.

#### Outra visualização no lugar da tabela

`renderView` mostra o que o app retorna no lugar da tabela, por exemplo um calendário ou cards. Ela recebe as linhas depois da busca, dos filtros e da ordenação, de todas as páginas.

```tsx
const [view, setView] = useState<"list" | "calendar">("list");

<DataGrid
  /* caption, columns, rows, getRowKey, getRowLabel */
  search={{ placeholder: "Search the events" }}
  toolbar={<ViewSwitch value={view} onChange={setView} />}
  renderView={view === "calendar" ? (events) => <EventCalendar events={events} /> : undefined}
/>
```

- O app guarda qual visualização é mostrada: ele passa `renderView` para a outra visualização, e `undefined` para a tabela. O grid guarda a busca e os filtros, então eles ficam quando a visualização muda, e se aplicam às duas.
- O campo de busca, a `toolbar` e "Clear filters" ficam acima da visualização.
- Uma visualização não tem células de cabeçalho. Então o filtro de cada coluna que é mostrada vai para a barra de ferramentas, como um botão de 32 pixels de altura com o ícone de filtro e o nome da coluna. O painel, o teclado e o nome dele são os de [o filtro de uma coluna](#o-filtro-de-uma-coluna).
- Com uma visualização não há seleção, nem páginas, nem menu das colunas. `loading` e `emptyMessage` pertencem à tabela: a visualização mostra o seu próprio texto para nenhuma linha.
- A visualização fica dentro de um elemento com `data-slot="view"`.

#### Manter o estado no endereço da página

O grid não lê nem escreve o endereço da página, e a biblioteca não importa o Next.js. O app faz isso com 2 props: `defaultState` é com o que o grid começa, e `onStateChange` é chamada com o estado completo depois de cada mudança. O adaptador abaixo guarda a busca, a ordenação, os filtros, a página e o tamanho da página nos parâmetros de consulta do endereço, com a navegação do Next.js. Depois de recarregar a página, ou quando uma pessoa abre um link salvo, o grid está igual.

O exemplo é a rota `/data/address` do playground deste repositório (`apps/playground/app/data/address/`). Os nomes dos parâmetros são os do app Intraweb, então os endereços salvos dele continuam funcionando:

| Parâmetro | Exemplo | Significado |
|---|---|---|
| `busca` | `busca=cake` | O texto do campo de busca |
| `ordem` | `ordem=name`, `ordem=-name` | O `id` da coluna ordenada. `-` na frente significa decrescente |
| `f-<column id>` | `f-status=active,paused` | As escolhas marcadas do filtro dessa coluna, com vírgulas; ou o texto de um filtro de texto |
| `f-<column id>` | `f-status=` | Vazio: uma pessoa desmarcou as escolhas padrão da coluna |
| `pagina` | `pagina=3` | A página. Não é escrito para a primeira página |
| `por-pagina` | `por-pagina=50` | As linhas de uma página. Não é escrito para o tamanho de página da tela |

Um valor que é o padrão não é escrito, então o endereço de um grid que ninguém mudou não tem parâmetro.

Arquivo 1, `grid-address.ts`: o estado como parâmetros de consulta, e de volta. Ele não conhece nenhum router, então também funciona com outro router.

```ts
const SEARCH = "busca";
const SORT = "ordem";
const FILTER_PREFIX = "f-";
const PAGE = "pagina";
const PAGE_SIZE = "por-pagina";

/** What reads one query parameter: URLSearchParams, and the result of useSearchParams of Next.js. */
type QueryReader = { get: (name: string) => string | null };

function readSort(text: string | null): DataGridSort {
  if (text === null || text === "") {
    return null;
  }
  return text.startsWith("-") ? { columnId: text.slice(1), descending: true } : { columnId: text, descending: false };
}

/** The filters of the address. Only a column that has a filter is read. */
function readFilters<Row>(query: QueryReader, columns: readonly DataGridColumn<Row>[]): DataGridFilters {
  const filters: DataGridFilters = {};
  for (const column of columns) {
    const text = query.get(`${FILTER_PREFIX}${column.id}`);
    if (column.filter === undefined || text === null) {
      continue;
    }
    if (column.filter.type === "options") {
      // An empty text is an empty list: every default choice unchecked.
      filters[column.id] = text === "" ? [] : text.split(",");
    } else if (text !== "") {
      filters[column.id] = text;
    }
  }
  return filters;
}

/**
 * The state that the grid starts with, read from the address: give it to
 * "defaultState". A page size that is not one of "pageSizes" is ignored.
 */
export function readGridState<Row>(
  query: QueryReader,
  columns: readonly DataGridColumn<Row>[],
  pageSizes: readonly number[],
): Partial<DataGridState> {
  const pageSize = Number(query.get(PAGE_SIZE));
  return {
    search: query.get(SEARCH) ?? "",
    sort: readSort(query.get(SORT)),
    filters: readFilters(query, columns),
    page: Math.max(1, Math.floor(Number(query.get(PAGE))) || 1),
    ...(pageSizes.includes(pageSize) ? { pageSize } : {}),
  };
}

/**
 * The query parameters of a state of the grid: what "onStateChange" writes in
 * the address. null means "take this parameter out of the address". A value
 * that is the default (no search, no sort, the first page, the page size of
 * the screen, the default of a filter) is taken out, so the address stays short.
 */
export function gridStateToQuery<Row>(
  state: DataGridState,
  columns: readonly DataGridColumn<Row>[],
  defaultPageSize: number,
): Record<string, string | null> {
  const sortPrefix = state.sort?.descending ? "-" : "";
  const query: Record<string, string | null> = {
    [SEARCH]: state.search === "" ? null : state.search,
    [SORT]: state.sort === null ? null : `${sortPrefix}${state.sort.columnId}`,
    [PAGE]: state.page > 1 ? String(state.page) : null,
    [PAGE_SIZE]: state.pageSize === defaultPageSize ? null : String(state.pageSize),
  };
  for (const column of columns) {
    if (column.filter === undefined) {
      continue;
    }
    const value = state.filters[column.id];
    const text = typeof value === "string" ? value : value?.join(",");
    query[`${FILTER_PREFIX}${column.id}`] = text ?? null;
  }
  return query;
}
```

O arquivo começa com `import type { DataGridColumn, DataGridFilters, DataGridSort, DataGridState } from "@toraline.tech/ui";`.

Arquivo 2, `use-grid-address.ts`: a navegação do Next.js.

```ts
"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { dataGridPageSizes } from "@toraline.tech/ui";
import type { DataGridColumn, DataGridState } from "@toraline.tech/ui";
import { gridStateToQuery, readGridState } from "./grid-address";

/** URLSearchParams writes "," ":" "(" ")" and "!" as codes. They are allowed as they are, and the address is easier to read. */
const READABLE: Record<string, string> = { "%2C": ",", "%3A": ":", "%28": "(", "%29": ")", "%21": "!" };

function readableQuery(params: URLSearchParams): string {
  return params.toString().replace(/%2C|%3A|%28|%29|%21/g, (code) => READABLE[code] ?? code);
}

/**
 * Keeps the search, the sort, the filters and the page of a DataGrid in the
 * address of the page, with the navigation of Next.js. It is the adapter
 * between the grid and the router: the library does not import Next.js.
 *
 * - The address is read once, when the grid is first shown: "defaultState".
 * - Each change of the grid replaces the address ("onStateChange"). It adds no
 *   step to the history of the browser, and it does not scroll the page.
 * - The other query parameters of the page are kept.
 * - One grid for each page: the names have no prefix.
 *
 * The component that calls it must be inside <Suspense>, because it reads the
 * query parameters (a rule of useSearchParams in Next.js).
 */
export function useGridAddress<Row>(columns: readonly DataGridColumn<Row>[], defaultPageSize: number) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [defaultState] = useState(() => readGridState(searchParams, columns, dataGridPageSizes));

  function onStateChange(state: DataGridState) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [name, value] of Object.entries(gridStateToQuery(state, columns, defaultPageSize))) {
      if (value === null) {
        params.delete(name);
      } else {
        params.set(name, value);
      }
    }
    const query = readableQuery(params);
    router.replace(query === "" ? pathname : `${pathname}?${query}`, { scroll: false });
  }

  return { defaultState, onStateChange };
}
```

A tela:

```tsx
"use client";

const PAGE_SIZE = 25;

export function ProductsGrid({ products }: { products: Product[] }) {
  const { defaultState, onStateChange } = useGridAddress(columns, PAGE_SIZE);
  return (
    <DataGrid
      /* caption, columns, rows, getRowKey, getRowLabel */
      search={{ placeholder: "Search the products" }}
      pageSize={PAGE_SIZE}
      defaultState={defaultState}
      onStateChange={onStateChange}
    />
  );
}
```

```tsx
// The page, a Server Component. useSearchParams needs <Suspense> around the component that calls it.
<Suspense fallback={<p>Loading…</p>}>
  <ProductsGrid products={products} />
</Suspense>
```

- O endereço é lido uma vez, quando o grid é mostrado pela primeira vez. Depois disso o grid guarda o seu próprio estado e responde na hora; o endereço o acompanha.
- Cada mudança substitui o endereço (`router.replace`), então o botão "voltar" do navegador sai da página em um passo.
- Os outros parâmetros de consulta da página são mantidos, por exemplo o que abre um painel lateral.
- Um grid para cada página: os nomes não têm prefixo.
- As colunas escondidas não estão no endereço. Elas são uma escolha da pessoa, não do link: veja [O menu das colunas](#o-menu-das-colunas).

### `ListItem`

Uma linha de uma lista de registros: um ícone, um título e uma segunda linha, e um valor e um status à direita.

```tsx
import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { ListItem } from "@toraline.tech/ui";

<ul>
  {requests.map((request) => (
    <li key={request.id}>
      <ListItem
        title={request.title}
        meta={request.date}
        value={request.hours}
        icon={CalendarDays}
        href={`/requests/${request.id}`}
        linkComponent={Link}
        selected={request.id === openRequestId}
      />
    </li>
  ))}
</ul>
```

| Prop | Valores | Significado |
|---|---|---|
| `title` | Texto ou elementos. Obrigatória | O texto principal. Uma linha: um texto longo termina com "…" |
| `meta` | Texto ou elementos | A segunda linha, por exemplo uma data. Uma linha: um texto longo termina com "…" |
| `value` | Texto ou elementos | O valor à direita, por exemplo `"8 h"`. Os dígitos dele têm todos a mesma largura |
| `status` | Elementos | Mostrado abaixo do valor, normalmente um badge com o status do registro |
| `icon` | Um componente de ícone | Um ícone mostrado antes do texto, em uma caixa de 40 pixels. Veja [Ícones](#ícones). É decoração: um leitor de tela o pula |
| `selected` | `true`, `false` (padrão) | O item que está aberto, por exemplo em um painel ao lado da lista. Ele recebe `aria-current="true"`, o fundo `bg-selected` e uma linha curta na cor da marca à sua esquerda |
| `href` | Um endereço | Com ele, o item é um link |
| `onClick` | Uma função | Chamada em um clique. Com ela e sem `href`, o item é um `<button>` |
| `linkComponent` | Um componente. Padrão `"a"` | O componente que renderiza o link. Um app Next.js passa o `Link` de `next/link` |
| `chevron` | `true` (padrão), `false` | A seta à direita de um link ou de um botão, que diz que o item abre outra página. `false` esconde a seta, por exemplo em um botão que faz algo no lugar. Um item que não pode ser pressionado nunca tem a seta |
| `trailing` | Elementos | O que a linha mostra na ponta direita, depois do valor e da seta: uma ação, por exemplo um [`IconButton`](#iconbutton) "mais" que abre um ActionMenu, ou um ícone. Uma linha pode ter a seta, `trailing`, ou os dois. Em um link ou um botão, `trailing` fica ao lado dele, não dentro, então pode ser um botão: um toque nele não segue o link |
| `disabled` | `true`, `false` (padrão) | `true`: um `<button>` que não pode ser tocado, para uma ação que não está disponível agora. Ele pode receber o foco, tem `aria-disabled="true"`, metade da opacidade e nenhuma seta; `href` e `onClick` são ignorados. Coloque o motivo em `meta`, para ele ser mostrado e lido |
| `size` | `"md"` (padrão), `"sm"` | A altura. `md`: pelo menos 64 pixels, a linha de uma lista de registros. `sm`: pelo menos 48 pixels, com uma caixa de 32 pixels para o ícone, a linha de um menu ou de uma página de configurações |

- As partes e as classes são as do ListItem do app Intraweb (`components/ui/list-item.tsx`). O item tem pelo menos 64 pixels de altura, ou 48 pixels com `size="sm"`.
- Sem `href` e sem `onClick` o item é um `<div>` que não pode ser pressionado: ele não tem seta à direita nem fundo sob o ponteiro.
- Elemento nativo principal: o `<a>`, o `<button>` ou o `<div>`. `className`, todas as outras props e `ref` vão para ele. O atributo HTML `title` não é aceito: `title` é o texto principal.
- Com `trailing` em um link ou um botão, a linha é um `<div>` (`data-slot="row"`) com duas partes lado a lado: o link ou o botão, com o ícone, o texto, o valor e a seta, e depois `trailing`. `className` vai para esse `<div>`; todas as outras props e `ref` vão para o link ou o botão.
- O componente não renderiza nenhum `<li>`: ponha cada item dentro de um `<li>` de uma lista.
- Teclado: Tab move o foco para um link ou um botão; Enter segue o link; Enter e Espaço pressionam o botão. O anel de foco é desenhado dentro do item.
- Leitor de tela: ele lê o título, a segunda linha, o valor e o status como o nome do link ou do botão. O item selecionado tem `aria-current="true"`.
- As partes internas têm `data-slot`: `icon`, `text`, `title`, `meta`, `end`, `value`, `chevron`, `trailing`, e `row` para o `<div>` de fora de um link ou um botão com `trailing`, cujo link ou botão então tem `main`. O `<div>` de fora pega o fundo da linha sob o ponteiro e quando selecionado, e assim a faixa de `trailing` combina.
- A lista `listItemSizes` e os tipos `ListItemProps` e `ListItemSize` são exportados.
- Ele não tem `"use client"`: também renderiza em um Server Component. Um item com `onClick` precisa de um Client Component em volta dele, porque uma função não pode ir de um Server Component para o navegador.

### `DocumentRow`

Um documento: o que é, onde está, de quem é a vez, e o que deu errado. É uma linha de uma lista, ou um cartão, e pode receber o arquivo do documento.

```tsx
import { IdCard } from "lucide-react";
import Link from "next/link";
import { DocumentRow, StateMessage, StatusBadge } from "@toraline.tech/ui";

<ul>
  <li>
    <DocumentRow
      icon={IdCard}
      title="Photo ID"
      meta="Proves who you are"
      fileName="passport.pdf"
      fileHref="/api/documents/photo-id/file"
      status={<StatusBadge label="Needs fix" variant="error" dot />}
      nextStep="Your turn: send a new one"
      href="/documents/photo-id"
      linkComponent={Link}
      issue={
        <StateMessage
          kind="error"
          announce={false}
          title="Your ID has expired"
          fix="Upload a current passport or driver's license."
        >
          It expired on March 12, 2026.
        </StateMessage>
      }
    />
  </li>
</ul>
```

Um cartão que recebe um arquivo. O app guarda o arquivo e devolve o nome dele, ou nada aparece depois da escolha:

```tsx
"use client";
import { useState } from "react";
import { IdCard } from "lucide-react";
import { DocumentRow, StatusBadge } from "@toraline.tech/ui";

export function PhotoId() {
  const [file, setFile] = useState<File>();
  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      <li>
        <DocumentRow
          orientation="vertical"
          icon={IdCard}
          title="Photo ID"
          status={file ? <StatusBadge label="Uploaded" variant="info" dot /> : <StatusBadge label="Needed" dot />}
          accept=".pdf,image/*"
          fileName={file?.name}
          onFileSelect={setFile}
          onFileRemove={() => setFile(undefined)}
        />
      </li>
    </ul>
  );
}
```

| Prop | Valores | Significado |
|---|---|---|
| `title` | Texto ou elementos. Obrigatório | O nome do documento. Um nome longo continua na próxima linha |
| `meta` | Texto ou elementos | Uma segunda linha, por exemplo por que o documento é necessário |
| `orientation` | `"horizontal"` (padrão), `"vertical"` | `"horizontal"`: uma linha de uma lista. `"vertical"`: um cartão com borda própria, tão alto quanto o mais alto ao lado |
| `fileName` | Texto | O nome do arquivo que a pessoa enviou. Quando falta, ainda não há arquivo |
| `fileHref` | Um endereço | Com ele e `fileName`, o nome do arquivo é um link que baixa o arquivo |
| `downloadLabel` | Texto. Quando falta: `"Download"` | A palavra que um leitor de tela diz antes do nome do arquivo nesse link |
| `onFileSelect` | `(file: File) => void` | Com ela, a linha recebe um arquivo: um botão abre o seletor de arquivos, e um arquivo pode ser solto em qualquer lugar da linha. O app confere o arquivo e envia |
| `onFileRemove` | `() => void` | Com ela, o arquivo tem um botão com um X. O app retira `fileName`, e o botão que escolhe um arquivo volta. Quando falta, o arquivo não pode ser removido, e com `onFileSelect` um novo substitui o atual |
| `accept` | Texto, por exemplo `".pdf,image/*"` | Os tipos que o seletor de arquivos mostra. Não é uma conferência: um arquivo solto pode ter outro tipo |
| `loading` | `true`, `false` (padrão) | `true` enquanto o arquivo é enviado. Nenhum arquivo pode ser escolhido, solto ou removido |
| `progress` | 0 a 100 | Quanto já foi enviado. Quando falta durante `loading`: um círculo que gira |
| `labels` | `{ upload, replace, drop, uploading, remove }` | Os textos da parte que recebe um arquivo. Cada um que falta tem o texto em inglês |
| `status` | Elementos. Obrigatório | O estado do documento, em geral um [`StatusBadge`](#statusbadge). Fica ao lado do título. Os status e as cores são do app |
| `nextStep` | Texto ou elementos | De quem é a vez, e até quando |
| `action` | Elementos | Outra ação, em geral um `Button` do tamanho `sm`. Para receber um arquivo, use `onFileSelect` |
| `issue` | Elementos | O que deu errado, em geral um [`StateMessage`](#statemessage) com um `title` e um `fix`. Ocupa a largura toda: abaixo da linha, ou no cartão antes do arquivo |
| `icon` | Um componente de ícone | Um ícone antes do texto, em um quadro. Em uma linha o quadro tem a altura dos textos; em um cartão e em um celular ele tem 40 pixels, e os textos começam abaixo dele. É decoração |
| `href` | Um endereço | Com ele, o título é um link |
| `onOpen` | `() => void` | Com ela e sem `href`, o título é um botão |
| `linkComponent` | Um componente. Quando falta: `"a"` | O componente que desenha o link. Um app Next.js passa o `Link` de `next/link` |

- Só o título abre o documento. O resto da linha não é pressionado, porque pode ter botões.
- O link do arquivo é um `<a download>` simples. Um navegador pode abrir um arquivo de outro site em vez de salvar: esse servidor precisa responder com `Content-Disposition: attachment`.
- A partir do breakpoint `sm`, o arquivo e a ação de uma linha ficam à direita. Em um celular eles ficam abaixo do texto.
- O app decide se um arquivo pode ser removido. Por exemplo, passe `onFileRemove` só até os documentos serem enviados.
- Passe `announce={false}` para a mensagem de `issue` quando ela já está lá ao abrir a página, para uma lista com vários problemas não interromper um leitor de tela.
- Coloque cada um dentro de um `<li>`: linhas em uma lista, em geral em um [`Card`](#card), e cartões em uma lista que é uma grade. Para um registro com textos curtos, veja [`ListItem`](#listitem). Para um arquivo em um formulário, com rótulo e dica, veja [`FileUpload`](#fileupload).
- Teclado: Tab leva o foco até o título quando ele abre o documento, depois até o arquivo, o botão que remove ou escolhe o arquivo, a ação e os controles do problema. Em um cartão, o problema vem antes do arquivo. Enter e Espaço abrem o seletor de arquivos. Depois que um arquivo é escolhido ou removido, o foco vai para o botão que fica no lugar do que foi pressionado.
- Leitor de tela: os nomes dos dois botões têm o documento e o arquivo, por exemplo "Upload Photo ID" e "Remove passport.pdf".
- Elemento nativo principal: a `<div>` mais externa. `className`, todas as outras props e `ref` vão para ela. As partes internas têm `data-slot`: `row`, `main`, `icon`, `heading`, `title`, `details`, `meta`, `next-step`, `end`, `file-area`, `file`, `upload`, `drop`, `uploading`, `issue`.
- A lista `documentRowOrientations` e os tipos `DocumentRowProps`, `DocumentRowOrientation` e `DocumentRowLabels` são exportados. Ele não tem `"use client"`; um app que passa `onFileSelect` o usa em um Client Component.

### `DetailPanel`

O detalhe do registro selecionado, mostrado ao lado de uma lista. Ele não cobre a página e não prende o foco dentro dele: a lista ainda pode ser usada.

```tsx
import { Button, DetailPanel } from "@toraline.tech/ui";

<DetailPanel
  title="Vacation of Marina Lopes"
  status={<StatusBadge status="open" />}
  onClose={closePanel}
  fields={[
    { label: "Period", value: "01/11/2026 to 10/11/2026" },
    { label: "Hours", value: "80 h" },
  ]}
  footer={<Button onClick={approve}>Approve</Button>}
/>
```

| Prop | Valores | Significado |
|---|---|---|
| `title` | Texto ou elementos. Obrigatória | O título, um `<h2>`. É o nome do painel para um leitor de tela |
| `status` | Elementos | Mostrado abaixo do título, normalmente um badge com o status do registro |
| `onClose` | Uma função | Chamada em um clique no botão de fechar. Sem ela, o painel não tem botão de fechar |
| `closeLabel` | Texto. Padrão `"Close"` | O nome do botão de fechar para um leitor de tela |
| `fields` | Uma lista de `{ label, value }` | Os campos do registro, mostrados como uma lista de nomes e valores. `label` é um texto que nenhum outro campo do painel tem; `value` é texto ou elementos |
| `footer` | Elementos | As ações do registro, mostradas na parte de baixo, à direita |
| `children` | Elementos | Mais conteúdo, mostrado depois dos campos |

- As partes e as classes são as do DetailPanel do app Intraweb (`components/ui/detail-panel.tsx`). A aparência foi comparada com a do Intraweb nos dois temas.
- Largura: a largura do seu contêiner, e 360 pixels a partir de uma tela com 1280 pixels de largura (`xl:w-90 xl:shrink-0`), então ele fica ao lado de uma lista em uma linha. Passe `className` para mudá-la.
- Elemento nativo principal: o `<aside>`. `className`, todas as outras props e `ref` vão para ele. O atributo HTML `title` não é aceito: `title` é o título do painel.
- Leitor de tela: o painel é uma região complementar com o nome do seu título. Os campos são uma lista de descrição (`<dl>`).
- Teclado: Tab move o foco para o botão de fechar e para os botões do rodapé. O conteúdo rola quando o app limita a altura do painel (`className="max-h-96"`); enquanto ele rola, ele pode receber o foco do teclado, então as teclas de seta o rolam.
- Enquanto o registro carrega, o app passa o seu próprio texto como `children` e `aria-busy="true"`.
- As partes internas têm `data-slot`: `header`, `title`, `body`, `fields`, `footer`.
- Os tipos `DetailPanelProps` e `DetailField` são exportados.
- Ele não tem `"use client"`: também renderiza em um Server Component. Um painel com `onClose` precisa de um Client Component em volta dele, porque uma função não pode ir de um Server Component para o navegador.

## Os componentes movidos dos apps (OPS-7)

Passo 1 do marco Desktop UI: os componentes que os apps da Toraline construíram em cima da biblioteca (Intraweb, o monorepo do portfólio e o boilerplate) foram movidos para ela, com a aparência e o comportamento que tinham no app. O que mudou em cada um está em `docs/decisions.md`, uma entrada por ticket.

### `FilterBuilder`

Um botão "Filtros" com um painel para montar um filtro a partir de condições sobre os campos de uma lista: cada condição tem um campo, um operador e um valor. As condições são combinadas com E ou OU, podem ser negadas com NÃO, e podem ficar em grupos. O app guarda o filtro, que é só dados, e filtra os registros com `applyFilter`.

```tsx
import { useState } from "react";
import { FilterBuilder, applyFilter, emptyFilter } from "@toraline.tech/ui";
import type { FilterField } from "@toraline.tech/ui";

type Product = { name: string; price: number | null; active: boolean };

const fields: FilterField<Product>[] = [
  { id: "name", label: "Name", type: "text", value: (product) => product.name },
  { id: "price", label: "Price", type: "number", value: (product) => product.price },
  { id: "active", label: "Active", type: "boolean", value: (product) => product.active },
];

function Products({ products }: { products: Product[] }) {
  const [filter, setFilter] = useState(emptyFilter());
  const rows = applyFilter(products, filter, fields);
  return (
    <>
      <FilterBuilder fields={fields} value={filter} onChange={setFilter} />
      <ul>{rows.map((product) => <li key={product.name}>{product.name}</li>)}</ul>
    </>
  );
}
```

| Prop | Valores | Significado |
|---|---|---|
| `fields` | Uma lista de `FilterField<T>` | Os campos pelos quais uma pessoa pode filtrar: `id` (curto, estável, seguro em um endereço), `label`, `type` (`"text"`, `"number"`, `"enum"`, `"boolean"`, `"list"`), `options` (as opções de um `"enum"`, obrigatório para ele) e `value(row)`, que lê o valor de um registro. Uma condição nova começa no primeiro campo. Sem campo, os botões que adicionam ficam desabilitados |
| `value` | Um `FilterGroup` | O filtro. Comece com `emptyFilter()` |
| `onChange` | Uma função `(next) => void` | Recebe o filtro novo depois de cada mudança. O filtro dado em `value` não é alterado |
| `maxDepth` | Um número. Padrão `2` | Quantos níveis de grupo dentro de grupo uma pessoa pode adicionar. `0`: só condições |
| `labels` | Um objeto | Os textos do painel. Cada um que falta tem o padrão em inglês. Veja abaixo |
| `align` | `"right"` (padrão), `"left"` | Quais bordas do botão e do painel ficam alinhadas, como em `Popover` |
| `panelClassName` | Texto | Classes para o painel, depois da largura da biblioteca (704 pixels, nunca mais largo que a janela menos 32 pixels) |
| `disabled` | O atributo HTML | O botão não pode ser pressionado |

- É um [`Popover`](#popover): um `Button` secundário cujo texto conta as condições (`"Filters"`, `"Filters (3)"`), e um painel abaixo dele. Enter, Espaço e um clique abrem o painel; Escape e um clique fora fecham o painel e devolvem o foco ao botão.
- O painel: o grupo raiz, e uma linha no fim com uma dica (`labels.hint`) e o botão "Clear filters", mostrado só enquanto existe uma condição. Um grupo é um `role="group"` chamado "Filter" (a raiz) ou "Group 2.1" (a posição dele). Um grupo tem uma caixa de seleção NOT, um select "All the conditions (AND)" / "Any condition (OR)", as condições e os grupos dele, e os botões "Condition" e "Group". Um grupo dentro do filtro tem um fundo discreto (`bg-subtle`), uma borda, e o botão "Remove the group". Um grupo novo começa com a combinação oposta à do pai e uma condição.
- Uma condição tem uma caixa de seleção NOT, um select do campo, um select do operador, o controle do valor, e um botão com um X que a remove. Uma troca do campo recomeça a condição no campo novo, e mantém o NOT.
- Os operadores de cada tipo de campo, em `filterOperatorsByType`: text `contains`, `eq` ("is equal to"), `starts`, `empty`; number `eq` ("="), `gt`, `gte`, `lt`, `lte`, `empty`; enum `is`; boolean `is`; list `has` ("contains"), `empty`. O controle do valor: um `TextInput` para um texto e uma lista, um `DecimalInput` para um número (vírgula ou ponto como separador decimal), um `Select` com as `options` para um enum, um `Select` "Yes" / "No" para um booleano, e nenhum controle para `empty`.
- Uma condição cujo campo não está em `fields` (por exemplo, de um link antigo) mostra um aviso em `text-warning` com o botão que a remove. `applyFilter` ignora essa condição; `filterProblems(filter, fields)` lista essas condições como dados (`{ kind: "unknown-field", field }` ou `{ kind: "unknown-operator", field, op }`), para o app escrever a mensagem dele.
- `applyFilter(rows, filter, fields)` é o filtro do app Intraweb: um texto é comparado sem acentos e sem diferença de maiúsculas; um número é lido com `parseDecimalInput`; uma lista casa quando um dos itens dela é o valor; uma condição ainda sem valor, ou com um número inválido, deixa todos os registros passarem; um grupo vazio também. `matchesFilter`, `countConditions`, `newCondition`, `emptyFilter`, `nodeAt`, `updateNode`, `removeNode`, `appendNode`, `conditionField` e `operatorsOf` são exportados para um app que edita ou guarda o filtro por conta própria.
- Os textos (`labels`), com os padrões: `button(count)` (`"Filters"`, `"Filters (3)"`), `buttonName(count)` (`"Advanced filters"`, `"Advanced filters, 3 conditions"`), `filter` (`"Filter"`), `group(position)` (`"Group 2.1"`), `not` (`"NOT"`), `negateFilter` (`"Negate the whole filter"`), `negateGroup` (`"Negate the group"`), `negateCondition` (`"Negate the condition"`), `join` (`"Combine the conditions"`), `joinGroup` (`"Combine the conditions of the group"`), `joinAll` (`"All the conditions (AND)"`), `joinAny` (`"Any condition (OR)"`), `removeGroup` (`"Remove the group"`), `removeCondition` (`"Remove the condition"`), `noConditions` (`"No condition. Add one to filter the list."`), `addCondition` (`"Condition"`), `addGroup` (`"Group"`), `field` (`"Field"`), `operator` (`"Operator"`), `value` (`"Value"`), `valuePlaceholder` (`"Value"`), `numberPlaceholder` (`"0"`), `yes` (`"Yes"`), `no` (`"No"`), `unknownField(fieldId)` (`"Unknown field \"color\" (ignored)"`), `operators` (o texto de cada operador para cada tipo de campo; um app que muda um dá o objeto inteiro), `hint` (`"The filter is in the address of the page: save the link to come back to it."`; `null` não mostra a linha) e `clear` (`"Clear filters"`).
- Elemento nativo principal: o `<button>` que abre o painel. Todas as outras props e `ref` vão para ele. `className` vai para o elemento mais externo, que contém o botão e o painel. As partes internas têm `data-slot`: `trigger` e `panel` (de `Popover`), `content`, `group` (com `data-depth`), `group-header`, `not`, `join`, `remove-group`, `empty`, `condition`, `field`, `operator`, `value`, `remove-condition`, `unknown-field`, `add`, `add-condition`, `add-group`, `footer`, `hint`, `clear`.
- Os tipos `FilterBuilderProps`, `FilterBuilderLabels`, `FilterField`, `FilterFieldType`, `FilterFieldValue`, `FilterOption`, `FilterOperator`, `FilterOperatorLabels`, `FilterCondition`, `FilterGroup`, `FilterNode`, `FilterPath` e `FilterProblem` são exportados, e as listas `filterFieldTypes`, `filterOperators` e `filterOperatorsByType`. O componente tem `"use client"`; as listas, os tipos e as funções do filtro ficam em arquivos sem ele.

### `MonthCalendar`

Um calendário mensal: a grade das semanas em uma tela com 768 pixels de largura ou mais, e a lista dos dias que têm um item em uma tela mais estreita. O app guarda o mês mostrado.

```tsx
import Link from "next/link";
import { MonthCalendar } from "@toraline.tech/ui";
import type { CalendarItem } from "@toraline.tech/ui";

const items: CalendarItem[] = [
  { key: 1, title: "Halloween party", start: "2026-11-07", time: "18:00", href: "/events/1" },
  { key: 2, title: "Christmas fair", start: "2026-11-28", end: "2026-12-01" },
];

<MonthCalendar
  label="Events"
  items={items}
  month={month}
  onMonthChange={setMonth}
  today="2026-11-07"
  locale="pt-BR"
  linkComponent={Link}
  labels={{ today: "Hoje", previousMonth: "Mês anterior", nextMonth: "Próximo mês" }}
/>
```

| Prop | Valores | Significado |
|---|---|---|
| `label` | Texto | O nome do que está no calendário, para o leitor de tela, por exemplo `"Events"`. Ele dá nome ao componente, à tabela e à lista do celular |
| `items` | Uma lista de `CalendarItem` | O que o calendário mostra. `key` (a chave do React), `title`, `start` (o primeiro dia, `"YYYY-MM-DD"`), `end` (o último dia, incluído; vazio: um dia só), `time` (mostrado antes do título no primeiro dia, por exemplo `"18:00"`), `href` (com ele, o item é um link), `details` (elementos pequenos abaixo do título no primeiro dia e na lista do celular, por exemplo um `StatusBadge`) |
| `month` | `"YYYY-MM"` | O mês mostrado. O app o guarda, por exemplo no endereço da página |
| `onMonthChange` | Uma função | Chamada com o novo mês, `"YYYY-MM"`, quando uma pessoa aperta um dos 3 botões |
| `today` | `"YYYY-MM-DD"` | Hoje: marcado na grade e na lista, e o mês que o botão "Today" pede. O app o informa, para que o servidor e o navegador desenhem o mesmo calendário |
| `locale` | Um nome de locale, `"en-US"` quando ausente | Os nomes dos meses e dos dias, e o primeiro dia da semana, por exemplo `"pt-BR"` |
| `firstDayOfWeek` | `0` a `6` | A primeira coluna da grade: `0` é domingo, `1` é segunda-feira. Quando ausente, o locale decide: domingo para `"en-US"` e `"pt-BR"`, segunda-feira para `"de-DE"` |
| `labels` | Um objeto, cada chave opcional | Os textos: `previousMonth` ("Previous month"), `today` ("Today"), `nextMonth` ("Next month"), `todayNote` ("today", depois da data de hoje na lista do celular), `continues` ("continues:", dito pelo leitor de tela antes de um item em um dia que não é o seu primeiro), `empty` ("Nothing this month."), `byDay` (uma função que dá nome à lista do celular: `(label) => \`${label} by day\``) |
| `linkComponent` | Um componente, `"a"` quando ausente | Renderiza um item com `href`. Recebe `href`, `className` e `children`. Um app Next.js informa o `Link` de `next/link` |

- A grade é uma `<table>` com uma legenda, mostrada a partir do breakpoint `md` do Tailwind CSS (uma tela com 768 pixels de largura ou mais). Os cabeçalhos são os dias da semana (o nome curto, com o nome longo em `abbr`). Cada dia é um `<time>` nomeado com a sua data completa. A célula de hoje tem `aria-current="date"`, e o seu número é um círculo preenchido na cor principal. Um dia do mês anterior ou do seguinte tem o fundo discreto `bg-subtle`.
- Um item de vários dias é desenhado em cada um dos seus dias. Na grade, os seus cantos são retos onde ele continua no dia anterior ou no seguinte, para parecer uma única barra ao longo da semana. Nos dias depois do primeiro, o leitor de tela ouve o texto de `labels.continues` antes do título.
- Em uma tela mais estreita a grade fica escondida e uma `<ol>` lista só os dias que têm um item, um card para cada dia, com a data como um título de nível 3. O card de hoje tem `aria-current="date"` e a palavra de `labels.todayNote` depois da data. Sem item no mês, a lista é o texto de `labels.empty`. Essa lista é a do app Intraweb; ela é redesenhada depois, no marco Mobile UI.
- Os 3 botões são um `IconButton` (o mês anterior), um `Button` (hoje) e um `IconButton` (o mês seguinte), todos `secondary` e `sm`. "Today" fica desabilitado enquanto o mês de hoje é mostrado. O nome do mês é um título de nível 2 com `aria-live="polite"`, para que o leitor de tela diga o novo mês depois de um toque.
- As datas são textos (`"YYYY-MM-DD"`), contados em UTC, para que um fuso horário nunca mova um dia. A função `shiftMonth(month, delta)` é exportada: `shiftMonth("2026-12", 1)` é `"2027-01"`.
- Limites conhecidos. O primeiro dia da semana vem da informação de semana de `Intl.Locale`, que um navegador pode não ter (o Firefox em 2026-12-01): esse navegador recebe domingo. Um app que precisa de segunda-feira em todo navegador informa `firstDayOfWeek={1}`. Os nomes dos meses e dos dias vêm dos dados Intl do lugar onde o componente renderiza; quando os dados do servidor e os do navegador diferem (por exemplo `"Mo"` e `"Mo."` para o alemão), o React reporta uma diferença de hidratação e mantém o texto do navegador.
- Elemento nativo principal: a `<section>`, nomeada com `label` e o mês. `className`, toda outra prop e `ref` vão para ela. As partes internas têm `data-slot`: `header`, `title`, `controls`, `grid`, `weekday`, `day`, `day-number`, `day-items`, `item`, `item-link`, `item-text`, `time`, `details`, `list`, `empty`, `list-day`, `list-day-title`, `list-day-items`.
- Os tipos `MonthCalendarProps`, `CalendarItem`, `MonthCalendarLabels` e `DayOfWeek` são exportados. É um Client Component, porque os botões chamam `onMonthChange`; o arquivo do app que informa a função também é um Client Component. `shiftMonth` e os tipos estão em um arquivo sem `"use client"`, para que um Server Component possa lê-los.

### `RecordDetail`

O detalhe completo de um registro, o mesmo componente em dois modos: ao lado da tabela (`panel`, dentro de `ListWithDetail`) ou na página própria do registro (`page`). O cabeçalho fica no topo enquanto o conteúdo rola.

```tsx
import { ActionMenu, RecordDetail, StatusBadge } from "@toraline.tech/ui";
import Link from "next/link";

<RecordDetail
  mode="panel"
  title={product.name}
  status={<StatusBadge label="Active" variant="success" />}
  fullPageHref={`/products/${product.id}`}
  linkComponent={Link}
  onClose={closeDetail}
  actions={
    <ActionMenu trigger="button" aria-label={`Actions of ${product.name}`} items={actions}>
      Actions
    </ActionMenu>
  }
  labels={{ fullScreen: "Tela cheia", close: "Fechar" }}
>
  <ProductForm product={product} />
</RecordDetail>
```

| Prop | Valores | Significado |
|---|---|---|
| `mode` | `"panel"` ou `"page"`. Padrão `"panel"` | `panel`: ao lado da tabela, sem cobri-la. `page`: a página própria do registro, sem a tabela. A lista `recordDetailModes` é exportada |
| `title` | Texto ou elementos. Obrigatório | O título, um `<h2>`, normalmente o nome do registro. Ele é o nome do detalhe para um leitor de tela |
| `status` | Elementos | Mostrado ao lado do título, normalmente um `StatusBadge` |
| `actions` | Elementos | Botões à direita do cabeçalho, por exemplo um `ActionMenu` com `trigger="button"` |
| `fullPageHref` | Texto | O endereço da página própria do registro. No modo `panel` ele é o link "Full screen"; em `page` ele não é usado |
| `linkComponent` | Um componente. Padrão `"a"` | Renderiza o link "Full screen". Um app Next.js dá o `Link` de `next/link` |
| `onClose` | Uma função | Chamada ao pressionar o botão de fechar, no modo `panel`. Sem ela, ou em `page`, não há botão de fechar |
| `labels` | `{ fullScreen, close }` | Os textos. Padrões: `"Full screen"` e `"Close"`. Um texto que falta mantém o padrão |
| `children` | Elementos | O conteúdo. Um formulário dentro dele põe as ações no cabeçalho com `RecordDetailActions` |

- As partes e as classes são as do RecordDetail do app Intraweb (`components/ui/record-detail.tsx`): um card (`bg-surface`, `shadow-card`, um canto de 12 pixels) com um cabeçalho e o conteúdo abaixo dele.
- O cabeçalho fica no topo enquanto o conteúdo rola (`sticky`). Em uma tela com menos de 1024 pixels de largura ele para 56 pixels abaixo do topo da janela, abaixo da barra superior do Intraweb, que também fica no topo; a partir de 1024 pixels ele para no topo. Um app com outra barra superior seleciona `[data-slot="header"]` no CSS dele.
- No modo `panel`, a partir de uma tela com 1280 pixels de largura (`xl`), o detalhe inteiro fica parado 20 pixels abaixo do topo da janela, tem no máximo a altura da janela menos 40 pixels, e o conteúdo dele rola.
- O título tem os valores do estilo de texto `heading-section` do Intraweb no modo `panel` (18 pixels, peso 500) e de `heading-page` no modo `page` (24 pixels, peso 600). Um título longo fica em uma linha e termina com "…".
- A ordem no cabeçalho: o título, o status, e à direita as ações do formulário (`RecordDetailActions`), o link "Full screen" (um `ButtonLink`, `ghost`, `sm`, com um ícone de seta), `actions`, e o botão de fechar (um `CloseButton`).
- Elemento nativo principal: o `<section>`, nomeado pelo título (`aria-labelledby`). `className`, todas as outras props e `ref` vão para ele, e `data-mode` guarda o modo. O atributo HTML `title` não é aceito: `title` é o título do detalhe. As partes internas têm `data-slot`: `header`, `title`, `actions`, `form-actions`, `full-page-link`, `body`.
- Teclado: Tab vai para as ações do formulário, o link "Full screen", `actions` e o botão de fechar, depois para dentro do conteúdo. Enter no botão de fechar fecha.
- Enquanto o registro carrega, o app dá o próprio texto como `children` e `aria-busy="true"`.
- Os tipos `RecordDetailProps`, `RecordDetailMode` e `RecordDetailLabels` são exportados. O arquivo tem `"use client"`; um Server Component ainda pode renderizá-lo, e lê `recordDetailModes` do pacote.

### `RecordDetailActions`

As ações do formulário principal de um registro: o botão de salvar e o aviso "salvo". Dentro de um `RecordDetail` elas vão para o cabeçalho dele, que fica no topo; em qualquer outro lugar (o diálogo que cria um registro) elas são uma linha no fim do formulário.

```tsx
import { useId } from "react";
import { Button, RecordDetailActions, useInRecordDetail } from "@toraline.tech/ui";

function ProductForm() {
  const formId = useId();
  const inDetail = useInRecordDetail();
  return (
    <form id={formId} onSubmit={save}>
      {/* The fields. */}
      <RecordDetailActions className="sm:col-span-2">
        {saved ? <p role="status">Product saved.</p> : null}
        {inDetail ? null : (
          <Button variant="ghost" onClick={cancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" form={formId} size={inDetail ? "sm" : "md"}>
          Save
        </Button>
      </RecordDetailActions>
    </form>
  );
}
```

| Prop | Valores | Significado |
|---|---|---|
| `children` | Elementos | O botão de salvar, com `form={id}`, e o aviso "salvo" |
| `className` | Classes | Usada só fora de um `RecordDetail`, por exemplo para posicionar a linha na grade do formulário |

- No cabeçalho o botão fica fora do `<form>`, então ele precisa de `form={id}` com o id do formulário. Pressionar ainda envia o formulário.
- `useInRecordDetail()` é `true` dentro de um `RecordDetail`. Um formulário então mostra só "Salvar", sem "Cancelar": o botão de fechar e o link "Voltar para a tabela" fazem isso. Fora, ele mostra "Cancelar" também.
- No servidor, e na primeira renderização no navegador, o cabeçalho ainda não está na página, então dentro de um `RecordDetail` as ações não renderizam nada; elas aparecem logo depois. Fora de um `RecordDetail` elas renderizam no servidor.
- Elemento nativo principal: o `<div>` da linha, dentro e fora (`data-slot="record-detail-actions"`). Todas as outras props e `ref` vão para ele.
- O tipo `RecordDetailActionsProps` é exportado. O arquivo tem `"use client"`.

### `ListWithDetail`

Uma tabela com o detalhe do registro aberto ao lado dela, sem cobri-la.

```tsx
import { ListWithDetail, RecordDetail } from "@toraline.tech/ui";

<ListWithDetail
  detail={
    openProduct ? (
      <RecordDetail key={openProduct.id} mode="panel" title={openProduct.name} onClose={closeDetail}>
        <ProductForm product={openProduct} />
      </RecordDetail>
    ) : null
  }
>
  <DataGrid columns={columns} rows={products} getRowKey={(product) => product.id} />
</ListWithDetail>
```

| Prop | Valores | Significado |
|---|---|---|
| `detail` | Elementos | O detalhe aberto, normalmente um `RecordDetail` com `mode="panel"`. Sem ele, a tabela ocupa toda a largura |
| `children` | Elementos | A tabela, normalmente um `DataGrid` |

- A partir de uma tela com 1280 pixels de largura (`xl`) os dois dividem a largura: o detalhe ocupa 52%, e no máximo 768 pixels. Abaixo disso o detalhe vem antes da tabela.
- O link do nome do registro na tabela abre o detalhe: um clique comum abre ao lado da tabela, e Ctrl, Cmd, Shift ou o botão do meio deixa o navegador seguir o link (uma nova aba). A função `isPlainClick(event)` separa os dois: `onClick={(event) => { if (isPlainClick(event)) { event.preventDefault(); openDetail(product.id); } }}`.
- Elemento nativo principal: o `<div>` externo. `className`, todas as outras props e `ref` vão para ele. As partes internas têm `data-slot`: `list`, `detail`.
- O tipo `ListWithDetailProps` é exportado. Ele não tem `"use client"`.

### `BackToListLink`

O link "Voltar para a tabela" acima de um `RecordDetail` com `mode="page"`: ele volta para a tabela, normalmente com o registro aberto ao lado.

```tsx
import { BackToListLink } from "@toraline.tech/ui";
import Link from "next/link";

<BackToListLink
  href={`/products?product=${product.id}`}
  linkComponent={Link}
  labels={{ backToList: "Voltar para a tabela" }}
/>
```

| Prop | Valores | Significado |
|---|---|---|
| `href` | Texto. Obrigatório | O endereço da tabela, normalmente com o registro aberto ao lado |
| `linkComponent` | Um componente. Padrão `"a"` | Renderiza o link. Um app Next.js dá o `Link` de `next/link` |
| `labels` | `{ backToList }` | O texto. Padrão `"Back to the table"` |

- Um link pequeno na cor de texto discreta (`text-secondary`), mais escuro sob o ponteiro, com uma seta de 16 pixels antes do texto. Ele mostra o anel de foco da biblioteca.
- Elemento nativo principal: o link. `className`, todas as outras props e `ref` vão para ele. A seta tem `data-slot="icon"`.
- Os tipos `BackToListLinkProps` e `BackToListLinkLabels` são exportados. Ele não tem `"use client"`.

### `ListSelect`

Um select cuja lista aberta tem o visual da biblioteca, não o visual do navegador: um controle que mostra o valor escolhido com uma seta e, abaixo dele, uma lista com superfície, borda e sombra. Um valor, ou vários com `multiple`.

```tsx
import { ListSelect } from "@toraline.tech/ui";

<ListSelect
  label="Topic"
  options={[{ value: "", label: "All topics" }, { value: "ai", label: "AI" }]}
  value={topic}
  onChange={setTopic}
/>

<ListSelect
  multiple
  label="Topics"
  options={topics}
  value={chosenTopics}
  onChange={setChosenTopics}
  labels={{ placeholder: "All topics", count: (count) => `${count} topics`, clear: "Clear" }}
/>
```

| Prop | Valores | Significado |
|---|---|---|
| `label` | Texto ou elementos | O nome visível do controle, mostrado acima dele e ligado a ele |
| `options` | Uma lista de `{ value, label }` | As opções, na ordem em que são mostradas. `value` é um texto, `label` o texto da opção |
| `multiple` | `true` ou ausente | Várias opções podem ser escolhidas. A lista fica aberta enquanto a pessoa escolhe |
| `value` | Um texto; com `multiple`, uma lista de textos | O valor da opção escolhida, ou os valores das opções escolhidas |
| `onChange` | Uma função | Chamada com o valor que a pessoa escolheu; com `multiple`, com os valores das opções escolhidas, na ordem de `options` |
| `labels` | Um objeto | Os textos: `placeholder` (o controle quando nada está escolhido, `"Choose…"`), `count` (o controle quando mais de 2 opções estão escolhidas, `(count) => "3 chosen"`) e `clear` (o botão que remove todas as escolhas, `"Clear"`). Os que faltam ficam em inglês |

- O controle mostra o nome da opção escolhida. Com `multiple` ele mostra os nomes de 1 ou 2 opções, e o texto de `labels.count` para mais. Quando nenhuma opção está escolhida, ele mostra `labels.placeholder`. Com `multiple` e pelo menos uma escolha, um botão com `labels.clear` fica à direita do rótulo e remove todas as escolhas.
- O controle tem a caixa dos controles de formulário da biblioteca (`TextInput`, `Select`): 48 pixels de altura em uma tela pequena e 40 pixels a partir do breakpoint `lg`. A lista aberta tem o visual de um menu (`rounded-lg`, `border-subtle`, `bg-surface`, `shadow-lg`), é pelo menos tão larga quanto o controle e no máximo 352 pixels de largura, ou a largura da janela menos 32 pixels, tem no máximo 256 pixels de altura e rola dentro de si mesma. Ela abre abaixo do controle, ou acima dele quando a janela não tem espaço abaixo (`data-side` é `"bottom"` ou `"top"`). Ela fica acima do conteúdo da página (`z-20`) e não o empurra para baixo.
- Teclado, com o foco no controle: Enter, Espaço, a seta para baixo e a seta para cima abrem a lista na primeira linha escolhida; Home e End abrem na primeira e na última linha. As setas, Home e End movem pelas linhas, e param nas duas pontas. Enter e Espaço escolhem a linha: com um valor a lista fecha, com `multiple` ela fica aberta e a mesma tecla remove a escolha de novo. Escape fecha a lista e o foco fica no controle. Tab fecha a lista e segue em frente, sem escolher. Uma letra vai para a próxima linha que começa com as letras digitadas, sem diferença de maiúsculas ou acentos. Um clique fora fecha a lista.
- Leitor de tela: segue o padrão "select-only combobox" das WAI-ARIA Authoring Practices. O controle tem o papel `combobox`, `aria-haspopup="listbox"`, `aria-expanded`, e mantém o foco o tempo todo. A lista tem o papel `listbox` (`aria-multiselectable="true"` com `multiple`) e cada linha o papel `option` com `aria-selected`. `aria-activedescendant` nomeia a linha em que as teclas estão; essa linha também tem `data-active`.
- Elemento nativo principal: o controle, uma `<div>` com o papel `combobox`. Todas as outras props e `ref` vão para ele; `className` vai para o elemento mais externo. As partes internas têm `data-slot`: `list-select` (o elemento mais externo), `label-row`, `label`, `clear`, `control`, `value`, `arrow`, `list`, `option`, `check`.
- Os tipos `ListSelectProps`, `ListSelectSingleProps`, `ListSelectMultipleProps`, `ListSelectLabels` e `ListSelectOption` são exportados.
- É um Client Component, porque guarda estado. `onChange` é uma função, então o arquivo do app que o usa também é um Client Component.

### `MultiSelectList`

Uma escolha de vários itens de uma lista longa, sempre aberta: um campo de busca e uma lista de caixas de seleção.

```tsx
import { MultiSelectList } from "@toraline.tech/ui";

<p className="text-sm font-medium text-strong">Suppliers</p>
<MultiSelectList
  label="Suppliers of the ingredient"
  options={suppliers.map((supplier) => ({ value: supplier.id, label: supplier.name }))}
  selected={form.suppliers}
  onChange={(selected) => update("suppliers", selected)}
  labels={{ empty: "No supplier yet." }}
/>
```

| Prop | Valores | Significado |
|---|---|---|
| `label` | Texto | O nome do grupo, para um leitor de tela. Ele não é mostrado: o app escreve o título visível acima da lista |
| `options` | Uma lista de `{ value, label }` | Os itens, na ordem em que são mostrados. `value` é um texto ou um número, `label` o texto do item |
| `selected` | Uma lista de valores | Os valores dos itens escolhidos |
| `onChange` | Uma função | Chamada com os valores dos itens escolhidos, na ordem em que foram escolhidos |
| `disabled` | O atributo HTML | O campo de busca e todas as caixas ficam desabilitados |
| `labels` | Um objeto | Os textos: `search` (o nome do campo de busca para um leitor de tela, `(label) => "Search in " + label`), `searchPlaceholder` (`"Search…"`), `selectedCount` (`(count) => "2 selected"`), `empty` (a mensagem quando `options` está vazio, `"Nothing to choose."`) e `noResults` (a linha quando a busca não encontra nada, `"No result for the search."`). Os que faltam ficam em inglês |

- A busca mantém só os itens cujo texto contém o texto digitado, sem diferença de maiúsculas. Ela não muda a escolha: um item escolhido antes continua escolhido enquanto a busca o esconde. O campo de busca não conta como alteração para a pergunta "descartar as alterações?" de `Modal` e `Drawer` (ele tem `data-overlay-ignore-dirty`).
- Ao lado do campo de busca, o texto de `labels.selectedCount` diz quantos itens estão escolhidos. Sem item em `options`, o texto de `labels.empty` é mostrado no lugar da lista.
- A lista tem no máximo 224 pixels de altura e rola dentro de si mesma. Cada linha é um `CheckboxControl` dentro de um `<label>` com o texto do item: um clique no texto muda a caixa, Espaço muda a caixa, e um leitor de tela diz o texto e "marcado" ou "não marcado". Tab vai para o campo de busca e depois para cada caixa.
- Elemento nativo principal: o `<fieldset>`. `className`, todas as outras props e `ref` vão para ele. `label` é a `<legend>` dele, que só um leitor de tela lê. As partes internas têm `data-slot`: `search-row`, `search-icon`, `count`, `empty`, `list`, `option`, `no-results`.
- Os valores são textos por padrão. Para uma lista de registros com um id numérico, dê o tipo: `MultiSelectList<number>`, ou deixe o TypeScript ler o tipo de `options`.
- Os tipos `MultiSelectListProps`, `MultiSelectListLabels` e `ListSelectOption` são exportados.
- É um Client Component, porque guarda o texto da busca. `onChange` é uma função, então o arquivo do app que o usa também é um Client Component.

### `MoveButtons`

Dois botões que movem uma linha de uma lista ou de uma tabela uma posição para cima ou para baixo. Eles são o jeito de reordenar pelo teclado; o arraste ([`DragHandle` e `useDragReorder`](#draghandle-and-usedragreorder)) é o jeito pelo ponteiro.

```tsx
import { MoveButtons, moveKey } from "@toraline.tech/ui";

const ids = products.map((product) => product.id);

{products.map((product, index) => (
  <li key={product.id}>
    {product.name}
    <MoveButtons
      label={product.name}
      previous={ids[index - 1]}
      next={ids[index + 1]}
      disabled={isSaving}
      onMove={(target) => reorder(moveKey(ids, product.id, target))}
    />
  </li>
))}
```

| Prop | Valores | Significado |
|---|---|---|
| `label` | Texto | O nome da linha para um leitor de tela, por exemplo o nome do produto. O nome do botão de subir é `Move <label> up` |
| `previous` | Uma chave (texto ou número) | A chave da linha de cima. Quando falta, a linha é a primeira e o botão de subir fica desabilitado |
| `next` | Uma chave | A chave da linha de baixo. Quando falta, a linha é a última e o botão de descer fica desabilitado |
| `disabled` | `true`, `false` | Os dois botões desabilitados, por exemplo enquanto o app salva a ordem. Quando falta: `false` |
| `onMove` | Função | Chamada com a chave da linha cujo lugar a linha movida toma: `previous` para o botão de subir, `next` para o de descer. `moveKey(keys, from, to)` dá as chaves na nova ordem |
| `labels` | Objeto | Os textos, cada um com um padrão em inglês: `moveUp(label)`, `moveDown(label)` (os nomes dos botões), `moveUpTitle`, `moveDownTitle` (as dicas deles), `movedUp(label)`, `movedDown(label)` (o que um leitor de tela ouve depois de um clique) |

- Cada botão é um [`IconButton`](#iconbutton) do tamanho `sm` (32 pixels) com uma seta, como no Intraweb.
- Depois de um clique, uma região ao vivo (um elemento escondido cujo texto um leitor de tela lê quando muda) diz `labels.movedUp(label)` ou `labels.movedDown(label)`, por exemplo `Carrot cake moved up`. O texto é definido no clique, antes de o app salvar a ordem.
- Quando o botão clicado fica desabilitado depois do movimento (a linha chegou ao topo ou ao fim, ou o app desabilitou os botões enquanto salva), o foco seria perdido para a página. O componente devolve o foco: para o botão clicado quando ele é habilitado de novo, senão para o outro botão. O foco não é tirado de um elemento para onde a pessoa o moveu.
- Elemento nativo principal: o `<span>` em volta dos dois botões (`inline-flex`, 4 pixels entre os botões). `className`, todas as outras props e `ref` vão para ele. As partes internas têm `data-slot`: `move-up`, `move-down`, `status` (a região ao vivo).
- Os tipos `MoveButtonsProps`, `MoveButtonsLabels` e `MoveButtonsKey` são exportados. Ele tem `"use client"`: a região ao vivo e o foco são estado.

### `DragHandle` and `useDragReorder`

Reordenar as linhas de uma lista ou de uma tabela arrastando, com o arrastar e soltar nativo do navegador. O hook `useDragReorder` dá as props da alça e de cada linha; `DragHandle` é os seis pontos no começo de uma linha que iniciam o arraste. O arraste é o jeito de reordenar pelo ponteiro; o jeito pelo teclado é o [`MoveButtons`](#movebuttons), então uma lista tem os dois.

```tsx
import { DragHandle, MoveButtons, dragRowClass, moveKey, useDragReorder } from "@toraline.tech/ui";

const ids = products.map((product) => product.id);
const drag = useDragReorder<number>((list, keys) => reorder(keys));

<ol aria-label="Products">
  {products.map((product, index) => (
    <li key={product.id} {...drag.rowProps("products", product.id, ids)} className={`flex gap-2 ${dragRowClass}`}>
      <DragHandle label={product.name} {...drag.handleProps("products", product.id)} />
      {product.name}
      <MoveButtons
        label={product.name}
        previous={ids[index - 1]}
        next={ids[index + 1]}
        onMove={(target) => reorder(moveKey(ids, product.id, target))}
      />
    </li>
  ))}
</ol>
```

`useDragReorder(onReorder)` devolve um objeto com duas funções:

| Função | Significado |
|---|---|
| `handleProps(list, key)` | As props da alça da linha `key` da lista `list`: `draggable`, `onDragStart`, `onDragEnd`. Espalhe-as em um `DragHandle` |
| `rowProps(list, key, keys)` | As props da linha: `onDragOver`, `onDrop`, e as marcas `data-dragging="true"` na linha arrastada e `data-drag-over="true"` na linha onde ela vai cair. `keys` são as chaves da lista na ordem em que estão na tela |

`onReorder(list, keys)` é chamada depois de soltar com mudança de ordem, com o id da lista e as chaves dela na nova ordem. Cada lista tem um id (`list`), e uma linha só cai na própria lista: os produtos de uma categoria não caem em outra.

As props de `DragHandle`:

| Prop | Valores | Significado |
|---|---|---|
| `label` | Texto | O nome da linha para a dica, por exemplo o nome do produto. A dica é `Drag <label>` |
| `disabled` | `true`, `false` | A linha não pode ser arrastada: `draggable`, `onDragStart` e `onDragEnd` ficam de fora, e a alça tem `data-disabled="true"`. Quando falta: `false` |
| `labels` | Objeto | Os textos: `drag(label)`, a dica, com um padrão em inglês |

- A alça fica escondida de um leitor de tela (`aria-hidden="true"`) e não recebe o foco: um leitor de tela usa os botões. Ela tem 20 pixels de largura; o ponteiro sobre ela é uma mão (`cursor-grab`), uma mão fechada enquanto a linha é arrastada. Desabilitada, ela tem a cor apagada e metade da opacidade.
- A classe `dragRowClass` desenha as marcas do hook. Um app a põe em cada linha, junto com as `rowProps`: a linha onde a linha arrastada vai cair tem o fundo de selecionado (`bg-selected`) e um contorno de 2 pixels dentro da borda na cor de foco; a linha arrastada tem 75% da opacidade. Um [`DataGrid`](#datagrid) recebe as `rowProps` do hook e essa classe na prop `rowProps`, e a alça e os botões em `rowActions`.
- A imagem sob o ponteiro durante o arraste é a linha inteira (`<tr>` ou `<li>`), não só a alça.
- Duas funções ajudam o app: `moveKey(keys, from, to)` leva a chave `from` para a posição de `to` (antes dela quando sobe, depois quando desce; devolve o mesmo array quando nada se move). `applyOrder(items, getKey, keys)` põe os itens de `keys` nessa ordem nas posições que eles já ocupam, e deixa os outros itens onde estão: o que uma lista filtrada na tela precisa.
- Elemento nativo principal de `DragHandle`: o `<span>`. `className`, todas as outras props e `ref` vão para ele. A prop `label` é o texto da dica; o atributo HTML `title` não é uma prop. O ícone tem `data-slot="icon"`.
- Os tipos `DragHandleProps`, `DragHandleLabels`, `DragReorder`, `DragHandleDragProps`, `DragRowProps` e `DragReorderKey` são exportados. `DragHandle`, `moveKey`, `applyOrder` e `dragRowClass` não têm `"use client"`; o hook tem.

### `Markdown`

Texto escrito em Markdown, renderizado: títulos, parágrafos, listas, links, texto em negrito e em itálico, e tabelas.

```tsx
import { Markdown } from "@toraline.tech/ui";

<Markdown content={note.body} />
```

| Prop | Valores | Significado |
|---|---|---|
| `content` | Texto | O texto em Markdown. HTML dentro dele é mostrado como texto, não interpretado |
| `className` | Classes | Adicionadas depois das classes da biblioteca. `text-base` substitui o texto pequeno |

- Ele não renderiza nada quando o texto está vazio ou só tem espaços e quebras de linha.
- O texto é `text-sm` com a altura de linha `leading-relaxed`, na cor `text-body`, com 12 pixels entre os blocos, como no Intraweb. O sabor GitHub do Markdown está ligado: tabelas, listas de tarefas, texto riscado, e um endereço solto é um link.
- Um título do texto fica dois níveis abaixo da marca dele, para que um título escrito por uma pessoa nunca concorra com o título da página: `# Title` é um `<h3>` com os valores do estilo de texto `heading-card`, `## Title` um `<h4>` com os valores de `label`, e `### Title` um `<h5>` no peso médio. Um link é `text-brand`, sublinhado, e abre em uma nova aba. Uma tabela tem a largura da caixa, e uma mais larga rola para os lados.
- Seguro por padrão: HTML dentro do texto é escapado e mostrado como texto, e um link com um endereço inseguro (`javascript:`) fica sem endereço.
- Ele usa os pacotes `react-markdown` 10.1.0 e `remark-gfm` 4.0.1 (os dois MIT), que são dependências deste pacote: um app não instala nada mais.
- Elemento nativo principal: a `<div>` em volta do texto. `className`, todas as outras props e `ref` vão para ela. As partes internas têm `data-slot`: `heading`, `list`, `link`, `table-scroll`, `table`, `header-cell`, `cell`.
- O tipo `MarkdownProps` é exportado. Ele não tem `"use client"`: também renderiza em um Server Component.

### `MarkdownEditor`

Um campo de texto para Markdown com uma pré-visualização: a aba "Write" mostra um textarea, a aba "Preview" mostra o texto renderizado por [`Markdown`](#markdown). Ele não tem label própria: coloque-o dentro de [`Field`](#field).

```tsx
"use client";
import { useState } from "react";
import { Field, MarkdownEditor } from "@toraline.tech/ui";

function NoteForm() {
  const [body, setBody] = useState("");
  return (
    <Field id="note-body" label="Notes" hint="Shown to the client.">
      <MarkdownEditor value={body} onChange={setBody} rows={6} />
    </Field>
  );
}
```

| Prop | Valores | Significado |
|---|---|---|
| `value` | Texto | O texto em Markdown. Obrigatória: o app guarda o texto |
| `onChange` | `(value: string) => void` | Chamada com o texto novo inteiro cada vez que uma pessoa o muda. Obrigatória |
| `rows` | Um número | A altura do textarea, em linhas de texto. Quando falta: 8 |
| `disabled` | O atributo HTML | O textarea não pode ser mudado. As abas continuam funcionando, então uma pessoa ainda pode ler a pré-visualização |
| `labels` | Um objeto | Os textos do editor. Cada um que falta tem seu padrão em inglês. Veja abaixo |

Os textos de `labels` (tipo `MarkdownEditorLabels`):

| Texto | Padrão em inglês | Onde |
|---|---|---|
| `modes` | `Editor mode` | O nome da fileira de abas, para um leitor de tela |
| `write` | `Write` | A aba que mostra o textarea |
| `preview` | `Preview` | A aba que mostra o texto renderizado |
| `nothingToPreview` | `Nothing to preview.` | A pré-visualização de um texto vazio |
| `help` | `Accepts Markdown: ## title, - item, 1. step, **bold**.` | O texto de ajuda abaixo do editor. Cada exemplo fica em um `<code>` |

- O editor é sempre controlado: `value` e `onChange` são obrigatórias, e `onChange` recebe o texto, não um evento, como no Intraweb.
- As abas são [`Tabs`](#tabs). O textarea é [`Textarea`](#textarea) na fonte de largura fixa (`font-mono`). A pré-visualização é uma caixa discreta (`bg-subtle`, `border-default`, `rounded-md`, com 96 pixels de altura no mínimo) com o texto renderizado por `Markdown`, ou o texto `nothingToPreview` quando o texto está vazio. O texto de ajuda é `text-xs text-tertiary`.
- Teclado: o de Tabs. Tab move o foco para a aba selecionada, depois para dentro do textarea. As setas Esquerda e Direita mudam o modo.
- Leitor de tela: dentro de Field, a label, a dica e a mensagem de erro ficam ligadas ao textarea, e o texto de ajuda é lido com ele (`aria-describedby`). Sozinho, ele precisa de `aria-label`. A aba selecionada tem `aria-selected="true"`.
- Elemento nativo principal: o `<textarea>`. Todas as outras props (`name`, `placeholder`, `maxLength`, `required`, `readOnly`, `aria-label`) e `ref` vão para ele. Enquanto a aba "Preview" está selecionada o textarea não está na página, então `ref` aponta para nada e um formulário nativo não envia o valor dele. `className` vai para a `<div>` mais externa. As partes internas têm `data-slot`: `tabs`, `textarea`, `preview`, `empty`, `help`.
- Os tipos `MarkdownEditorProps` e `MarkdownEditorLabels` são exportados. Ele tem `"use client"`: ele guarda a aba selecionada.

### `Sidebar`

O menu lateral de um app de desktop: aberto, ele mostra as seções com os seus apps e páginas; fechado, só os ícones.

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Store } from "lucide-react";
import { Sidebar } from "@toraline.tech/ui";
import type { NavSection } from "@toraline.tech/ui";

const sections: NavSection[] = [
  { id: "prontera", label: "Prontera", items: [{ id: "hours", href: "/hours", label: "Hours", icon: Clock }] },
  {
    id: "juno",
    label: "Juno",
    items: [
      {
        id: "juno-management",
        href: "/juno",
        label: "Juno management",
        icon: Store,
        children: [
          { href: "/juno/catalog", label: "Catalog" },
          { href: "/juno/stock", label: "Stock", badge: 3 },
        ],
      },
    ],
  },
];

<Sidebar
  sections={sections}
  currentPath={usePathname()}
  linkComponent={Link}
  logo={Logo}
  open={open}
  onOpenChange={setOpen}
  footer={(open) => <UserMenu showName={open} />}
/>
```

| Prop | Valores | Significado |
|---|---|---|
| `sections` | Uma lista de `NavSection` | As seções do menu. Uma seção tem `id`, `label` e `items`, uma lista de `NavItem`. Um item (um app) tem `id`, `href`, `label`, `icon` (um componente, veja [Ícones](#ícones)) e `children`, uma lista de `NavChild`. Um filho (uma página) tem `href`, `label` e `badge`, o número das suas pendências |
| `currentPath` | Texto | O caminho da página em que a pessoa está, por exemplo `"/juno/stock"`. O link dessa página tem `aria-current="page"`. Um app Next.js dá o resultado de `usePathname()` |
| `linkComponent` | Um componente | Renderiza cada link. Ele recebe `href`, `className`, `aria-current`, `aria-label`, `onClick` e `children`. Quando falta: `"a"`. Um app Next.js dá o `Link` de `next/link`, para que um toque não carregue a página inteira de novo |
| `open` | `true`, `false` | Se o menu está aberto, quando o app guarda o estado (controlado). Dê junto com `onOpenChange` |
| `onOpenChange` | Uma função | Chamada com o novo estado (`true` para aberto) quando a pessoa aperta o botão que abre ou fecha o menu |
| `defaultOpen` | `true`, `false` | Se o menu começa aberto, quando o componente guarda o estado (não controlado). Quando falta: `true` |
| `logo` | Um componente | O logo do app, mostrado no link para a página inicial: um componente que desenha um `<svg>` com a cor do texto, como um ícone. Ele tem 32 pixels de altura com o menu aberto e 28 com o menu fechado |
| `homeHref` | Texto | O endereço da página inicial. Quando falta: `"/"` |
| `footer` | Elementos, ou uma função | O que o app coloca no rodapé do menu, por exemplo o usuário e um botão que instala o app. Uma função recebe se o menu está aberto, para que o app mostre menos enquanto ele está fechado |
| `labels` | Um objeto | Os textos: `home` ("Home"), `navigation` ("Main", o nome da região de navegação), `openMenu` ("Open menu"), `closeMenu` ("Close menu"), `withPending` ("with pending items") e `pendingCount(count)` ("3 pending"). Quando falta, ou para cada texto que falta: o padrão em inglês |

- Aberto, o menu tem 288 pixels de largura: o link para a página inicial com o logo ao lado do texto, o botão que fecha o menu, as seções ([`NavTree`](#navtree)) e o rodapé. Fechado, ele tem 80 pixels de largura: o logo acima do texto, o botão que abre o menu, um ícone de 48 pixels para cada app, e o rodapé. Cada ícone leva à primeira página do seu app e tem um tooltip com o nome do app; o app atual tem as cores da marca e uma marca na borda esquerda, e um app com pendências tem um ponto. Uma linha separa duas seções. A largura se move só para uma pessoa que não pediu menos movimento.
- O app decide onde o menu aparece e guarda a escolha. O Intraweb mostra o menu a partir de 1024 pixels, aberto a partir de 1280 pixels, guarda a escolha no `localStorage` e dá `open` e `onOpenChange`. A biblioteca não guarda nada.
- O app atual vem de `currentPath`, com a função exportada `findActiveNavItem(sections, currentPath)`: o item cujo endereço, ou cujo endereço de página, é o maior início do caminho atual (`"/hours/providers"` é o item "Providers", não o item "Hours"). Um app também pode chamá-la, por exemplo para o título da página. As funções `isNavPathActive(currentPath, href)`, `navItemHasPending(item)` e `navItemPrimaryHref(item)` também são exportadas.
- Os 3 ícones que o menu desenha por conta própria são os do Intraweb: os dois do botão de abrir e fechar e a seta de um acordeão. O app não dá ícone para eles.
- Teclado: Tab passa pelo link da página inicial, pelo botão de abrir e fechar, pelos links e pelo rodapé. Enter ou Espaço no botão abre ou fecha o menu.
- Leitor de tela: o botão de abrir e fechar tem `aria-expanded`. Os links ficam em uma região de navegação com o nome `labels.navigation`. No menu fechado, a linha entre duas seções é um separador com o nome da seção que ela começa, e um app com pendências tem o nome "Juno management, with pending items".
- Elemento nativo principal: o `<div>` mais externo, com `data-state="open"` ou `data-state="closed"`. `className`, todas as outras props e `ref` vão para ele. As partes internas têm `data-slot`: `header`, `home-link`, `toggle`, `nav`, `closed-items`, `closed-section`, `separator`, `closed-item`, `closed-link`, `current-mark`, `pending`, `footer`, e as do `NavTree`.
- Os tipos `SidebarProps`, `SidebarLabels`, `NavSection`, `NavItem` e `NavChild` são exportados. Ele tem `"use client"`: um app o renderiza a partir de um Client Component, como o shell do Intraweb faz, porque os ícones e o componente de link são componentes.

### `NavTree`

As seções do menu de um app de desktop, cada uma com um título e os seus apps: um app com páginas é um acordeão, um app sem páginas é um link.

```tsx
import Link from "next/link";
import { NavTree } from "@toraline.tech/ui";

<NavTree sections={sections} currentPath={pathname} linkComponent={Link} onNavigate={closeDrawer} />
```

| Prop | Valores | Significado |
|---|---|---|
| `sections` | Uma lista de `NavSection` | As seções do menu, como em [`Sidebar`](#sidebar) |
| `currentPath` | Texto | O caminho da página em que a pessoa está. O link dessa página tem `aria-current="page"`, e o acordeão do app dela começa aberto |
| `linkComponent` | Um componente | Renderiza cada link. Ele recebe `href`, `className`, `aria-current`, `onClick` e `children`. Quando falta: `"a"` |
| `labels` | Um objeto | Os textos: `withPending` ("with pending items") e `pendingCount(count)` ("3 pending"). Quando falta, ou para cada texto que falta: o padrão em inglês |
| `onNavigate` | Uma função | Chamada depois de um toque em um link. Uma gaveta que mostra a árvore em uma tela pequena fecha com ela |

- Cada seção é um `<section>` com o nome do seu título, um `<h2>` em letras maiúsculas pequenas. Os apps dela são uma lista, a 2 pixels um do outro.
- Um app com páginas é um botão de 40 pixels com o ícone, o nome e uma seta. Um toque mostra ou esconde a lista das suas páginas, que tem uma linha guia à esquerda e uma marca na linha ao lado da página atual. Uma página com pendências mostra o número em um [`CountBadge`](#countbadge). Enquanto o acordeão está fechado, um ponto depois do nome diz que uma página tem pendências.
- O acordeão do app da página atual começa aberto. Quando o caminho atual passa para outro app, o acordeão desse app também abre. Um acordeão que a pessoa fechou continua fechado enquanto o caminho se move dentro do mesmo app.
- Um app sem páginas é um [`NavLink`](#navlink).
- Teclado: Tab passa pelos botões e pelos links. Enter ou Espaço em um botão abre ou fecha o seu acordeão.
- Leitor de tela: um botão tem `aria-expanded`, `aria-controls` com o id da sua lista enquanto está aberto, e `aria-current="true"` quando o app dele é o app da página atual. O link da página atual tem `aria-current="page"`. Os ids vêm do React, então duas árvores em uma página (um menu e uma gaveta) não os compartilham.
- Elemento nativo principal: o `<div>` mais externo. `className`, todas as outras props e `ref` vão para ele. As partes internas têm `data-slot`: `section`, `heading`, `items`, `item`, `accordion-button`, `label`, `pending`, `pages`, `page`, `current-mark`, `page-link`, `badge`.
- Os tipos `NavTreeProps` e `NavTreeLabels` são exportados. Ele tem `"use client"`.

### `NavLink`

Um link do menu de um app de desktop: um ícone, um texto e o número de pendências.

```tsx
import Link from "next/link";
import { Clock } from "lucide-react";
import { NavLink } from "@toraline.tech/ui";

<NavLink href="/hours" label="Hours" icon={Clock} current={pathname === "/hours"} badge={3} linkComponent={Link} />
```

| Prop | Valores | Significado |
|---|---|---|
| `href` | Texto | O endereço da página |
| `label` | Texto | O texto do link |
| `icon` | Um componente | O ícone, veja [Ícones](#ícones). Ele é decoração: um leitor de tela o pula |
| `current` | `true`, `false` | `true` quando o link é a página atual: ele tem `aria-current="page"` e as cores da marca. Quando falta: `false` |
| `badge` | Um número | As pendências da página. Um [`CountBadge`](#countbadge) com o número é mostrado quando ele é maior que 0 |
| `linkComponent` | Um componente | Renderiza o link. Ele recebe `href`, `className`, `aria-current`, `onClick` e `children`. Quando falta: `"a"` |
| `labels` | Um objeto | O texto: `pendingCount(count)` ("3 pending"), o que o badge significa para um leitor de tela. Quando falta: o padrão em inglês |

- O link tem 40 pixels de altura, com um ícone de 20 pixels, o texto no tamanho pequeno e no peso médio da fonte de títulos, e o badge à direita. Um texto longo é cortado com três pontos. Em repouso o texto é discreto (`text-secondary`); sob o ponteiro ele tem um fundo claro; na página atual ele tem a cor da marca sobre um fundo claro da marca.
- Elemento nativo principal: o link, o elemento que `linkComponent` renderiza. `className`, todas as outras props e `ref` vão para ele. As partes internas têm `data-slot`: `label`, `badge`.
- Os tipos `NavLinkProps` e `NavLinkLabels` são exportados. Ele não tem `"use client"`.

### `BottomNav`

O menu fixo na parte de baixo de um celular, com as 3 a 5 páginas principais de um app feito primeiro para o celular. Cada item mostra o seu ícone; o item atual mostra o ícone e o nome em uma pílula escura.

```tsx
import Link from "next/link";
import { BookOpen, House, List, NotebookPen } from "lucide-react";
import { BottomNav } from "@toraline.tech/ui";

const items = [
  { label: "Home", href: "/", icon: House },
  { label: "Library", href: "/library", icon: BookOpen },
  { label: "Lists", href: "/lists", icon: List },
  { label: "Journal", href: "/journal", icon: NotebookPen },
];

<BottomNav items={items} currentPath={pathname} aria-label="Main menu" linkComponent={Link} className="md:hidden" />
```

| Prop | Valores | Significado |
|---|---|---|
| `items` | Uma lista de `BottomNavItem` (`label`, `icon`, `href` ou `onClick`, `exact`, `count`, `countLabel`) | Os 3 a 5 itens, na ordem deles. Um item com `href` é um link, e um com `onClick` é um botão. `href` é único no menu: ele também é a chave do item para o React. `exact: true` faz um item ser o atual só na sua própria rota. `count` é um número no canto do ícone, e `countLabel` é o que ele significa, com o número dentro ("3 itens") |
| `currentPath` | Texto | O caminho da página em que a pessoa está, por exemplo o resultado de `usePathname()`. O item dessa rota é o atual, e também o item de uma rota acima dela (`/library` em `/library/shelf/3`), como no TabNav |
| `aria-label` | Texto | O nome do `<nav>` para um leitor de tela, por exemplo "Menu principal". Obrigatório |
| `linkComponent` | Um componente | Renderiza cada link. Ele recebe `href`, `className`, `aria-current`, `data-slot` e `children`. Quando falta: `"a"` |

- A barra fica fixa na parte de baixo da janela, com 56 pixels de altura, com a área segura do celular (`env(safe-area-inset-bottom)`) embaixo dela, na cor da superfície com uma linha em cima. Cada item tem pelo menos 44 por 44 pixels.
- O item atual tem `aria-current="page"` e uma pílula escura (`bg-inverse`, `text-inverse`) com o ícone e o nome; um nome com mais de 120 pixels termina com três pontos. Os outros itens mostram só o ícone, em `text-icon` (mais forte sob o ponteiro); o nome deles fica escondido na tela e é lido por um leitor de tela.
- Teclado: Tab passa pelos itens; Enter segue um link; Enter e Espaço pressionam um botão. O componente não move o foco.
- Um item com `count` mostra o número no canto do seu ícone, como o [`IconWithCount`](#iconwithcount), também quando ele é o item atual (a pílula então tem 12 pixels entre o ícone e o nome). `countLabel` é obrigatório com `count`. Ele não é mostrado: um leitor de tela o lê depois do nome ("Carrinho, 3 itens"). Com `count: 0` nenhum número aparece, e o nome é só `label`.
- Um item que faz alguma coisa, por exemplo sair, tem `onClick` no lugar de `href`: `{ label: "Log out", onClick: logOut, icon: LogOut }`. Ele é um `<button>`, e nunca é o item atual. O TypeScript recusa um item com os dois ou sem nenhum. O `label` de um botão é único entre os botões do menu.
- Elemento nativo principal: o `<nav>`. `className`, todas as outras props e `ref` vão para ele. As partes internas têm `data-slot`: `list`, `item`, `pill`, `icon`, `label`.
- Os tipos `BottomNavProps` e `BottomNavItem` são exportados. Os nomes das props são os do TabNav e do Sidebar: `currentPath`, `aria-label`. Ele não tem `"use client"`.

### `Avatar`

A foto de uma pessoa, ou as iniciais do nome dela, em um círculo.

```tsx
import { Avatar } from "@toraline.tech/ui";

<Avatar name="Ana Souza" src={person.photoUrl} size="lg" />
<Avatar name="Ana Souza" aria-hidden={false} role="img" aria-label="Ana Souza" />
```

| Prop | Valores | Significado |
|---|---|---|
| `name` | Texto. Obrigatório | O nome da pessoa. As iniciais dele são mostradas quando não há foto: a primeira letra da primeira palavra e da última palavra (`"Ana Souza"` dá `AS`), ou as 2 primeiras letras de um nome com uma palavra |
| `src` | Texto | O endereço da foto. Quando falta ou está vazio, as iniciais são mostradas |
| `size` | `"sm"`, `"md"` (padrão), `"lg"` | 32, 40 ou 96 pixels, os tamanhos do Intraweb |

- Ele é decoração: tem `aria-hidden="true"`, e assim um leitor de tela pula ele. O elemento em volta dá o nome da pessoa, por exemplo o botão do [`UserMenu`](#usermenu). Um app que mostra o avatar sozinho torna ele visível com `aria-hidden={false}`, `role="img"` e `aria-label`.
- As iniciais ficam na fonte de título com o peso médio, na cor da marca sobre um fundo discreto da marca (`bg-primary-muted text-brand`). A foto preenche o círculo e mantém as proporções, sobre `bg-subtle`.
- A foto é um `<img>` simples com `alt` vazio, como no Intraweb. A biblioteca não importa o Next.js.
- Elemento nativo principal: o `<span>`. `className`, todas as outras props e `ref` vão para ele. A foto tem `data-slot="picture"`.
- A lista `avatarSizes`, a função `initialsOf(name)` e os tipos `AvatarProps` e `AvatarSize` são exportados. Ele não tem `"use client"`: também renderiza em um Server Component.

### `UserMenu`

O avatar da pessoa que está logada, como um botão que abre um menu com o nome dela, os links da área pessoal dela e uma ação como "Sair". O Intraweb mostra ele no rodapé do menu lateral.

```tsx
"use client";

import Link from "next/link";
import { CircleUserRound, LogOut } from "lucide-react";
import { UserMenu } from "@toraline.tech/ui";

<UserMenu
  name={user.name}
  description={`Level ${user.level}`}
  src={user.avatarUrl}
  badge={user.level}
  showName={!collapsed}
  linkComponent={Link}
  items={[
    { key: "account", label: "My account", href: "/personal/account", icon: CircleUserRound },
    { key: "sign-out", label: "Sign out", icon: LogOut, onSelect: signOut, dividerBefore: true },
  ]}
/>
```

| Prop | Valores | Significado |
|---|---|---|
| `name` | Texto. Obrigatório | O nome da pessoa. Ele fica no cabeçalho do menu e no nome do botão, e dá as iniciais do avatar |
| `description` | Texto | Uma segunda linha abaixo do nome, por exemplo o nível da pessoa. Ela também fica no nome do botão, depois de uma vírgula |
| `src` | Texto | O endereço da foto da pessoa. Quando falta ou está vazio, o avatar mostra as iniciais |
| `badge` | Texto ou elementos | Um texto curto no canto inferior direito do avatar, por exemplo o nível. Mostrado só enquanto `showName` é false |
| `showName` | `true`, `false` (padrão) | `true`: o nome e a descrição são mostrados ao lado do avatar, e o botão tem a largura do container, como no menu lateral aberto do Intraweb. `false`: o avatar sozinho, em um botão redondo |
| `items` | Uma lista de itens. Obrigatório | Os itens do menu, na ordem em que são mostrados. Um link tem `href`; uma ação tem `onSelect`, e pode ter `disabled` e `hint` (por que ela não pode ser escolhida). Os dois têm `key`, `label`, `icon` e `dividerBefore` (`true` desenha uma linha acima do item). Sem item, o componente não renderiza nada |
| `linkComponent` | Um componente. Quando falta: `"a"` | O componente que renderiza cada link. Ele recebe `href`, `className`, `role`, `tabIndex`, `onClick` e `children`. Um app Next.js dá o `Link` de `next/link` |
| `labels` | Um objeto | Os textos. Cada um que falta tem seu padrão em inglês. Veja abaixo |

Os textos (`labels`), com seus padrões: `menu(name)` (`"Menu of Ana Souza"`), o nome do botão e do menu para um leitor de tela.

- O visual do menu é o do [`ActionMenu`](#actionmenu): a mesma caixa, os mesmos itens. O menu tem 256 pixels de largura, é renderizado em `<body>` e abre abaixo do botão, alinhado à borda esquerda dele. Ele abre acima quando não há espaço abaixo, e fica dentro da janela.
- Teclado, no botão: Enter, Espaço e a seta para baixo abrem o menu com o foco no primeiro item; a seta para cima abre com o foco no último. No menu: as setas movem entre os itens e dão a volta, Home e End vão para o primeiro e o último, uma letra vai para o próximo item que começa com ela, Enter e Espaço escolhem o item, Escape fecha o menu e devolve o foco ao botão, Tab fecha o menu. Um toque fora do menu fecha ele.
- Um link fecha o menu e deixa a página com o navegador ou com `linkComponent`. Uma ação fecha o menu, devolve o foco ao botão e chama `onSelect`. Uma ação desabilitada pode receber o foco, diz seu `hint`, e não pode ser escolhida.
- Em um celular, um toque no botão (ou a seta para baixo ou para cima) abre uma [`Sheet`](#sheet) no lugar do menu. A largura é lida no toque: abaixo de 768 pixels, a Sheet; a partir de 768 pixels, o menu. A página é a mesma no servidor e no navegador, e uma janela redimensionada com a Sheet aberta mantém a Sheet até ela fechar. No topo da Sheet: o [`Avatar`](#avatar) de 96 pixels, o nome e a descrição, centralizados; o título da Sheet é o nome, lido por um leitor de tela e não mostrado. Depois, uma linha por item, um [`ListItem`](#listitem) do tamanho `"sm"` (48 pixels de altura): um link tem uma seta, uma ação não tem, e uma ação desabilitada é um botão com `aria-disabled="true"` que não faz nada: ela tem metade da opacidade, pode receber o foco e mostra seu `hint` como segunda linha. `dividerBefore` desenha uma linha acima do item, como no menu. Um toque em uma linha fecha a Sheet; uma ação então chama `onSelect`. A Sheet é um diálogo: Tab fica dentro dela, Escape e um toque na camada escura fecham ela, e o foco volta para o botão. As linhas são links e botões simples, não um `role="menu"`. Em um celular o botão tem `aria-haspopup="dialog"`; o servidor renderiza `"menu"`, e o navegador corrige depois de começar.
- Leitor de tela: o botão tem o nome `labels.menu(name)` e a descrição depois de uma vírgula (`"Menu of Ana Souza, Level 3"`), como um texto escondido dentro do botão. O avatar, o badge e os textos visíveis de `showName` são decoração. O botão não tem `aria-label`, e assim o texto visível e o nome não podem diferir para uma ferramenta que segue a fala (WCAG 2.5.3). O menu (`role="menu"`) tem o nome `labels.menu(name)`; cada grupo de itens é um `role="group"`.
- Elemento nativo principal: o `<button>`. `className`, todas as outras props e `ref` vão para ele; `disabled` desabilita ele. As partes internas têm `data-slot`: `trigger`, `picture`, `badge`, `label`, `texts`, `name`, `description`, `menu`, `header`, `group`, `item`, e na Sheet `sheet`, `sheet-header`, `sheet-name`, `sheet-description`, `sheet-group`, `sheet-item`.
- Os tipos `UserMenuProps`, `UserMenuItem`, `UserMenuLink`, `UserMenuAction` e `UserMenuLabels` são exportados. Ele é um Client Component (`"use client"`), porque guarda se o menu está aberto; os itens dele têm funções, e assim o arquivo do app que usa ele é um Client Component também.

### `Card`

A caixa simples em volta de um item: uma borda, um canto e um padding, sem cabeçalho e sem partes próprias.

```tsx
import { Card } from "@toraline.tech/ui";

<ul className="flex flex-col gap-3">
  {tasks.map((task) => (
    <Card as="li" key={task.id} className="flex flex-col gap-3">
      <h3>{task.name}</h3>
      <p>{task.note}</p>
    </Card>
  ))}
</ul>

<Card as="article" variant="strong">
  <h3>Design tokens in practice</h3>
  <p>How one set of tokens gives two themes to every app.</p>
</Card>
```

| Prop | Valores | Significado |
|---|---|---|
| `as` | `"div"` (padrão), `"article"`, `"section"`, `"li"` | O elemento HTML do card: um `<div>` para uma caixa sem significado próprio, um `<article>` para um item que existe sozinho, um `<section>` para uma parte de uma página, um `<li>` para um item de uma lista (dentro de um `<ul>` ou de um `<ol>`) |
| `variant` | `"subtle"` (padrão), `"strong"` | `subtle`: a cor da página (`bg-page`), a borda discreta `border-default` e sem sombra, para um item de uma lista. `strong`: a sua própria superfície (`bg-surface`), a borda `border-default` e a sombra `shadow-card`, para uma grade com muitos cards |
| `children` | Elementos | O conteúdo do card. O app o escreve: um título, um texto, botões |

- Todo card tem o canto `rounded-xl` (16 pixels) e um padding de 16 pixels (`p-4`). Ele não tem cabeçalho: para um card com título, subtítulo e ações, use [`Panel`](#panel).
- As listas `cardVariants` e `cardElements` são exportadas.
- Um texto pequeno em um card subtle usa `text-secondary` ou mais escuro: sobre o fundo da página o contraste de `text-tertiary` é 4,47 no tema claro, abaixo dos 4,5 que a regra de acessibilidade pede.
- Elemento nativo principal: o elemento que `as` nomeia. `className` é adicionado depois das classes da biblioteca, então uma classe do app para o layout do conteúdo (`flex flex-col gap-3`) é adicionada, e uma classe para a mesma propriedade CSS substitui a da biblioteca (`p-6` substitui `p-4`). Todas as outras props e `ref` vão para o elemento. O card escreve a sua variante como `data-variant`. Ele não tem parte interna, então não tem `data-slot`.
- Os tipos `CardProps`, `CardVariant` e `CardElement` são exportados. Ele não tem `"use client"`.

### `LoginForm`

O formulário de uma página de login: um campo de e-mail, um campo de senha e um botão, construído com `Field`, `TextInput` e `Button`.

```tsx
import { LoginForm } from "@toraline.tech/ui";

<LoginForm
  labels={{ submit: "Sign in" }}
  error={loginFailed ? "The email or the password is not correct." : undefined}
  pending={loginRequest.isPending}
  onSubmit={({ email, password }) => loginRequest.mutate({ email, password })}
/>
```

| Prop | Valores | Significado |
|---|---|---|
| `onSubmit` | Uma função | Chamada com `{ email, password }` quando a pessoa envia o formulário com os dois campos preenchidos. O e-mail não tem espaço nas pontas |
| `labels` | Um objeto, cada chave opcional | Os textos: `email`, `password`, `submit`, `emailRequired`, `passwordRequired`, e os dois nomes do botão de `passwordToggle`: `showPassword`, `hidePassword`. Um texto que falta é o texto em inglês: "Email", "Password", "Log in", "Type your email.", "Type your password.", "Show password", "Hide password" |
| `error` | Texto ou elementos | O erro de um login que falhou. Ele é mostrado acima do botão, em uma região com `role="alert"`, que um leitor de tela lê na hora. Os campos mantêm o que foi digitado |
| `pending` | `true` ou `false` | `true` enquanto a requisição de login roda: o botão mostra um spinner e tem `aria-busy="true"`, e um clique ou a tecla Enter não envia nada. Ainda dá para digitar nos campos |
| `passwordToggle` | `true` ou `false` | `true`: um botão com um olho dentro do campo de senha, no lado direito. Um clique mostra a senha como texto, e mais um clique a esconde. Quando falta: `false`, e o campo não tem botão |

- As partes ficam a 16 pixels uma da outra, uma acima da outra. A caixa de erro tem as classes `border-error`, `bg-error` e `text-error`.
- Um clique no botão, ou a tecla Enter em um campo, com um campo vazio não envia nada: cada campo vazio recebe a mensagem de `labels` abaixo dele, ligada a ele pelo `Field` (`aria-describedby` e `aria-invalid="true"`), e o foco vai para o primeiro campo vazio. A mensagem some quando a pessoa preenche o campo. Um e-mail só de espaços conta como vazio.
- O campo de e-mail tem `type="email"` e `autoComplete="username"`; o campo de senha tem `type="password"` e `autoComplete="current-password"`. O formulário tem `noValidate`, então o navegador não mostra mensagem própria.
- Elemento nativo principal: o `<form>`. `className`, todas as outras props e `ref` vão para ele. As partes internas têm `data-slot`: `email-field` e `password-field` (os dois `Field`), `alert` (a caixa de erro) e `submit` (o botão).
- Com `passwordToggle` a senha começa escondida, e o botão nunca envia o formulário. Ele é um [`IconButton`](#iconbutton) de 40 pixels, e de 32 pixels a partir do breakpoint `lg`. O nome dele muda com o estado: `showPassword`, depois `hidePassword`. O botão que o Microsoft Edge coloca em um campo de senha fica escondido. O botão tem o `data-slot` `password-toggle`, e a `<div>` em volta do campo e do botão tem `password-wrapper`. Um tema que define o espaço interno de um campo no próprio CSS deixa ali o espaço do botão: 48 pixels, e 40 a partir do breakpoint `lg`.
- Os tipos `LoginFormProps`, `LoginFormLabels` e `LoginFormCredentials` são exportados.
- É um Client Component, porque guarda o que a pessoa digitou. `onSubmit` é uma função, então o arquivo do app que o usa também é um Client Component.

### `Pagination`

Os controles de página de uma lista que não é uma tabela: o botão da página anterior, a página mostrada ("Page 2 of 3") e o botão da página seguinte.

```tsx
import { Pagination } from "@toraline.tech/ui";

<Pagination
  page={page}
  pageCount={pageCount}
  onPageChange={setPage}
  labels={{ navigation: "Pages of the list" }}
/>
```

| Prop | Valores | Significado |
|---|---|---|
| `page` | Um número, obrigatório | O número da página mostrada. A primeira página é 1 |
| `pageCount` | Um número, obrigatório | Quantas páginas a lista tem. Com 1 ou menos o componente não mostra nada |
| `onPageChange` | Uma função, obrigatória | Chamada com o número da página que a pessoa pediu: `page - 1` ou `page + 1` |
| `labels` | Um objeto, cada chave opcional | Os textos. `navigation`: o nome do grupo para um leitor de tela ("Pagination"). `previous` e `next`: o texto dos dois botões ("Previous", "Next"). `status`: uma função que recebe a página e o número de páginas e devolve o texto entre os botões ("Page 2 of 3") |

- Os dois botões são o [`Button`](#button) desta biblioteca, `secondary` e `sm`. O botão da página anterior fica desabilitado na primeira página, e o botão da página seguinte na última página. Não há botões com número de página.
- O texto entre os botões tem `aria-live="polite"`: um leitor de tela diz a nova página depois de um clique.
- Os controles ficam em uma linha, a 12 pixels um do outro (`gap-3`), e vão para a linha seguinte quando o espaço é estreito. O texto tem o tamanho pequeno e a cor discreta (`text-sm text-secondary`).
- Os controles de página dentro de uma tabela são os do [`DataGrid`](#datagrid), que não usa este componente.
- Elemento nativo principal: o `<nav>`, nomeado por `labels.navigation`. `className`, todas as outras props e `ref` vão para ele. As partes internas têm `data-slot`: `previous`, `status`, `next`.
- Os tipos `PaginationProps` e `PaginationLabels` são exportados. É um Client Component, porque tem os event handlers dos botões; o arquivo do app que dá `onPageChange` também é um Client Component.

### `Skeleton`, `SkeletonValue` e `SkeletonGroup`

As formas cinzas mostradas enquanto o conteúdo carrega: uma forma, uma forma dentro de uma linha de texto, e o grupo de formas de uma parte de uma página.

```tsx
import { Panel, Skeleton, SkeletonGroup, SkeletonValue } from "@toraline.tech/ui";

<SkeletonGroup label="Loading the contract.">
  <Panel>
    <Skeleton className="h-7 w-40" />
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-8 w-24" />
  </Panel>
</SkeletonGroup>

<p>
  Checks: <SkeletonValue label="loading" className="h-4 w-40" />
</p>
```

| Prop | Valores | Significado |
|---|---|---|
| `className` (Skeleton) | Classes | O tamanho e a forma: `h-4 w-40` para uma linha de texto, `h-24 w-full` para um bloco, `size-10 rounded-full` para um círculo. A forma não tem tamanho próprio |
| `label` (SkeletonValue) | Texto | O que a forma representa, para um leitor de tela que lê a linha. Não é mostrado. Quando falta: `Loading` |
| `className` (SkeletonValue) | Classes | O tamanho da forma. Quando falta: `h-4 w-24`, um valor curto |
| `label` (SkeletonGroup) | Texto | O que está carregando, para um leitor de tela: `Loading the tasks.`. Não é mostrado. O app dá o texto, traduzido |
| `children` (SkeletonGroup) | Elementos | As formas, dispostas como o conteúdo que elas representam |
| `className` (SkeletonGroup) | Classes | O layout das formas, por exemplo `flex flex-col gap-2`. O grupo não tem classes próprias |

- Uma forma tem o fundo `bg-muted`, que segue o tema, e o canto `rounded-md`. Ela pulsa devagar (`motion-safe:animate-pulse`): uma pessoa que pediu menos movimento ao dispositivo vê uma forma parada.
- `Skeleton` é um bloco (`block`). Ele não diz nada a um leitor de tela (`aria-hidden="true"`).
- `SkeletonValue` fica dentro de uma linha de texto (`inline-block align-middle`) e guarda o seu label só para um leitor de tela (`sr-only`): o label de um campo fica, e só o valor dele é cinza. Ele não anuncia nada por si só.
- `SkeletonGroup` tem `role="status"` e `aria-busy="true"`, então um leitor de tela diz a frase quando tem tempo e sabe que a parte está ocupada. A frase está no grupo só para um leitor de tela, e dá o nome ao grupo (`aria-labelledby`). Só essa parte da página é cinza; o resto fica no lugar.
- Elemento nativo principal: o `<span>` de `Skeleton` e de `SkeletonValue`, o `<div>` de `SkeletonGroup`. `className`, todas as outras props e `ref` vão para ele. `data-slot`: `skeleton`, `skeleton-value`, `skeleton-group`, e `label` na frase do grupo.
- Os tipos `SkeletonProps`, `SkeletonValueProps` e `SkeletonGroupProps` são exportados. Nenhum arquivo tem `"use client"`.

### `StateMessage`

Uma mensagem em uma caixa com borda: o estado de uma lista ou de uma página (carregando, vazia ou com falha), ou o que está errado com uma coisa, por que, e como corrigir.

```tsx
import { Button, StateMessage } from "@toraline.tech/ui";

<StateMessage kind="loading">Loading the todos.</StateMessage>

<StateMessage kind="empty">You have no todo yet.</StateMessage>

<StateMessage
  kind="error"
  action={<Button variant="secondary" size="sm" onClick={() => todos.refetch()}>Try again</Button>}
>
  The todos could not be loaded.
</StateMessage>

<StateMessage
  kind="error"
  title="Your ID has expired"
  fix="Upload a current passport or driver's license."
  action={<Button size="sm" onClick={startUpload}>Upload a new ID</Button>}
  onClose={hideMessage}
>
  It expired on March 12, 2026.
</StateMessage>
```

| Prop | Valores | Significado |
|---|---|---|
| `kind` | `loading`, `empty`, `warning`, `error` | O que a mensagem diz: a resposta ainda não chegou, a resposta não tem linhas, algo precisa de atenção e a pessoa pode continuar, ou algo falhou ou precisa ser corrigido. Obrigatória; a lista `stateMessageKinds` tem os quatro valores |
| `title` | Texto ou elementos | O que está errado. Com ele, os textos têm 14 pixels, e `warning` e `error` mostram um ícone |
| `children` | Texto ou elementos. Obrigatório | O texto da mensagem. Com um `title`, é o motivo. O app dá o texto, traduzido |
| `fix` | Texto ou elementos | Como corrigir, abaixo do texto |
| `action` | Elementos | Um controle abaixo do texto, por exemplo um botão que envia a requisição de novo |
| `onClose` | `() => void` | Com ela, a mensagem tem um botão com um X. O app então deixa de mostrar a mensagem |
| `closeLabel` | Texto. Quando falta: `"Close"` | O nome desse botão para um leitor de tela |
| `announce` | `true` (quando falta), `false` | `false`: sem `role`, então um leitor de tela lê a mensagem só quando a pessoa chega nela |

- `loading`, `empty` e `warning` têm `role="status"`: um leitor de tela lê o texto quando tem tempo. `error` tem `role="alert"`: ele lê o texto na hora.
- Para mensagens que fazem parte da página, por exemplo uma para cada documento de uma lista, passe `announce={false}`. Sem isso, cada erro interrompe um leitor de tela.
- Quando a mensagem é fechada o botão some, então o app move o foco do teclado, por exemplo para o título da lista. Com várias mensagens, diga em `closeLabel` qual delas o botão fecha.
- `loading` e `empty` têm as cores discretas `border-default bg-surface text-secondary`; `warning` tem `border-warning bg-warning text-warning`; `error` tem `border-error bg-error text-error`. A caixa tem o canto `rounded-md`, um padding de 16 pixels, e a ação 12 pixels abaixo do texto, os dois à esquerda.
- `loading` é um texto, sem spinner. Para formas cinzas no lugar do conteúdo, veja `Skeleton`. Para a forma grande com um ícone e um título, veja [`EmptyState`](#emptystate).
- Elemento nativo principal: o `<div>`. `className`, todas as outras props e `ref` vão para ele. Ele tem `data-variant` com o tipo. O texto é um `<p>` com `data-slot="text"`; a ação é renderizada como o app a dá. Com um `title`, um `fix` ou `onClose` existem também as partes `error-icon`, `content`, `texts`, `title` e `fix`.
- Os tipos `StateMessageProps` e `StateMessageKind` e a lista `stateMessageKinds` são exportados. Ele não tem `"use client"`.

### `ActionBar`

Uma barra fixa na parte de baixo de uma página interna de um app feito primeiro para o celular, com uma ou duas ações, por exemplo "Adicionar itens". A página rola por trás dela.

```tsx
import { History, Plus } from "lucide-react";
import { ActionBar, Button } from "@toraline.tech/ui";

<ActionBar aria-label="Actions of the list">
  <Button variant="secondary" icon={History}>
    History
  </Button>
  <Button icon={Plus}>Add items</Button>
</ActionBar>
```

| Prop | Valores | Significado |
|---|---|---|
| `children` | Um ou dois Buttons | As ações |
| `aria-label` | Texto | O nome do grupo para um leitor de tela. Quando falta: o grupo não tem nome |

- A barra fica fixa na parte de baixo da janela, na cor da superfície com uma linha em cima: 16 pixels nos lados, 12 pixels acima dos botões, e 12 pixels embaixo deles mais a área segura do celular (`env(safe-area-inset-bottom)`).
- Um botão tem a largura da barra. Dois botões ficam lado a lado com a mesma largura, a 8 pixels um do outro.
- A página deixa espaço embaixo do seu conteúdo para a barra, então o último item nunca fica escondido. Dentro do slot `bottomBar` do [`AppShell`](#appshell), o AppShell faz isso e mantém a barra na largura da coluna do conteúdo em um desktop. Fora do AppShell, a barra tem a largura da janela, e a página acrescenta o espaço.
- Elemento nativo principal: um `<div>` com `role="group"`. `className`, todas as outras props e `ref` vão para ele.
- O tipo `ActionBarProps` é exportado. Ele não tem `"use client"`.

### `PhotoPicker`

Uma lista de fotos pequenas. A pessoa escolhe uma, e o app mostra essa foto grande. A foto principal é do app.

```tsx
"use client";

import { useState } from "react";
import { PhotoPicker } from "@toraline.tech/ui";

const photos = [
  { id: "whole", src: "/whole-small.jpg", label: "The whole plant" },
  { id: "leaf", src: "/leaf-small.jpg", label: "A leaf" },
];

const [selectedId, setSelectedId] = useState("whole");

<PhotoPicker aria-label="Photos of the plant" photos={photos} selectedId={selectedId} onSelect={setSelectedId} />
```

| Prop | Valores | Significado |
|---|---|---|
| `aria-label` | Texto. Obrigatória | O nome da lista para um leitor de tela |
| `photos` | Uma lista de `{ id, src, label }`. Obrigatória | `id`: um nome que nenhuma outra foto da lista tem. `src`: o endereço da imagem, uma versão pequena é suficiente. `label`: o que a foto mostra, para um leitor de tela |
| `selectedId` | Texto. Obrigatória | O `id` da foto escolhida |
| `onSelect` | `(id) => void`. Obrigatória | Chamada com o `id` da foto que a pessoa escolhe |
| `orientation` | `"row"` (padrão), `"column"`, `"responsive"` | `"row"`: lado a lado, 60 por 68 pixels. `"column"`: uma abaixo da outra, 88 por 104 pixels. `"responsive"`: uma linha, e uma coluna a partir de 768 pixels |

- A foto escolhida tem uma borda `border-brand`. As outras têm uma borda com a cor `--bg-surface` em uma linha, e nenhuma borda em uma coluna.
- Cada foto é um radio, porque só uma pode ser escolhida: Tab vai para a escolhida, e as setas escolhem a próxima ou a anterior.
- Quando as fotos não cabem, a lista rola e a página não. A lista rola sozinha até a foto escolhida. Uma coluna precisa de uma altura dada pelo app para rolar, por exemplo `className="max-h-96"`.
- Elemento nativo principal: o `<div>` mais externo, com `role="radiogroup"`. `className`, todas as outras props e `ref` vão para ele. As partes internas têm o atributo `data-slot` com os valores `photo`, `picture` e `input`.
- A lista `photoPickerOrientations` e os tipos `PhotoPickerProps`, `PhotoPickerPhoto` e `PhotoPickerOrientation` são exportados. Ele tem `"use client"`.

### `PhotoTile`

Uma foto em uma grade de fotos, com um lugar para uma etiqueta e um lugar para botões. A foto pode ser um link, um botão ou só uma imagem.

```tsx
import { IconButton, ItemTag, PhotoTile } from "@toraline.tech/ui";

<PhotoTile
  src="/plant.jpg"
  alt="The whole plant"
  tag={<ItemTag>Main</ItemTag>}
  actions={
    <IconButton
      icon={MoreIcon}
      variant="secondary"
      aria-label="Actions of the photo"
      className="size-9 rounded-full border-transparent"
    />
  }
/>
```

| Prop | Valores | Significado |
|---|---|---|
| `src` | Texto | O endereço da imagem. Quando falta, o quadro mostra `emptyIcon` |
| `alt` | Texto. Obrigatório | O que a foto mostra, ou "Sem foto" quando não há imagem. É também o nome do link ou do botão |
| `size` | `"md"` (padrão), `"sm"` | `"md"`: ocupa a largura da coluna, 5 de largura para 6 de altura. `"sm"`: 64 por 72 pixels, com espaço só para a foto e o estado dela |
| `tag` | Qualquer elemento | O que fica no canto inferior esquerdo, por exemplo um `ItemTag` |
| `actions` | Qualquer elemento | O que fica no canto superior direito, por exemplo um `IconButton` que abre um `ActionMenu` |
| `status` | `"ready"` (padrão), `"sending"`, `"failed"` | O que acontece com a foto. A foto fica mais apagada, e uma caixa pequena diz o estado |
| `statusText` | Texto. Obrigatório com `"sending"` e `"failed"` | O texto do estado, por exemplo "Enviando". No tamanho `"sm"` só um leitor de tela lê |
| `emptyIcon` | Um componente de ícone | O ícone de um quadro sem foto. É decoração |
| `href` | Texto | O endereço para onde a foto leva. Com ele, a foto é um link |
| `onClick` | Função | Chamada quando a pessoa pressiona a foto. Com ela e sem `href`, a foto é um botão |
| `linkComponent` | Um componente. `"a"` quando falta | Renderiza o link. Um app Next.js passa o `Link` de `next/link` |

- A etiqueta e os botões ficam ao lado do link ou do botão, não dentro dele: pressionar uma ação não pressiona a foto.
- O quadro não anuncia uma mudança de `status`. Um app que quer que o leitor de tela fale na hora mostra uma mensagem, por exemplo `StateMessage`.
- Elemento nativo principal: a `<div>` mais externa. `className`, todas as outras props e `ref` vão para ela. Ela tem `data-size` e `data-status`; as partes internas têm `data-slot` com os valores `main`, `picture`, `empty`, `status`, `spinner`, `error-icon`, `tag` e `actions`.
- As listas `photoTileSizes` e `photoTileStatuses` e os tipos `PhotoTileProps`, `PhotoTileSize` e `PhotoTileStatus` são exportados. Ele não tem `"use client"`.

### `AddPhotoTile`

O quadro que adiciona uma foto, com o tamanho de um `PhotoTile`. Pressionar abre a câmera ou os arquivos do aparelho.

```tsx
"use client";

import { AddPhotoTile } from "@toraline.tech/ui";

<AddPhotoTile label="Add photos" icon={CameraIcon} multiple onAddPhotos={(files) => sendPhotos(files)} />
```

| Prop | Valores | Significado |
|---|---|---|
| `label` | Texto ou elementos. Obrigatório | O texto do quadro, e o nome dele para um leitor de tela |
| `icon` | Um componente de ícone. Obrigatório | O ícone acima do texto, por exemplo uma câmera. É decoração |
| `onAddPhotos` | `(files: File[]) => void`. Obrigatório | Chamada com os arquivos que a pessoa escolheu. O app confere o tamanho e o tipo, e envia |
| `loading` | `true`, `false` (padrão) | `true`: um círculo que gira fica no lugar do ícone, e pressionar não faz nada. O quadro mantém o foco do teclado |
| `multiple` | O atributo HTML | A pessoa pode escolher mais de uma foto por vez |
| `accept` | O atributo HTML. `"image/*"` quando falta | Os tipos de arquivo que a pessoa pode escolher |
| `disabled` | O atributo HTML | Por exemplo quando o item já tem todas as fotos |

- É um `<input type="file">` de verdade. Depois de cada escolha ele fica vazio de novo, então o mesmo arquivo pode ser escolhido duas vezes. Os arquivos estão só em `onAddPhotos`: um formulário enviado não os tem.
- Elemento nativo principal: o `<input>`. `className` vai para o elemento mais externo, o `<label>`. Todas as outras props e `ref` vão para o `<input>`. As partes internas têm `data-slot` com os valores `input`, `label` e `spinner`.
- O tipo `AddPhotoTileProps` é exportado. Ele tem `"use client"`.

### `TagBadge`

Uma tag: um ponto na cor que o app escolhe, e o nome da tag.

```tsx
import { TagBadge } from "@toraline.tech/ui";

<TagBadge name="Work" color="#1565C0" />
```

| Prop | Valores | Significado |
|---|---|---|
| `name` | Texto, obrigatório | O nome da tag. Ele é sempre mostrado: a cor sozinha nunca distingue as tags |
| `color` | Texto na forma `#RRGGBB`, obrigatório | A cor da tag. Ela colore só o ponto. Um valor em outra forma (`red`, `#FFF`, um texto vazio) dá um ponto cinza, a cor do ponto neutro do StatusBadge |

- O texto é `text-primary` sobre o fundo `bg-subtle`, com a borda `border-default`: classes de token, então o nome pode ser lido nos dois temas seja qual for a cor da tag. A cor da tag é escrita só no ponto, como um estilo inline (`style={{ backgroundColor: color }}`), nunca no texto nem no fundo.
- O ponto é um círculo de 10 pixels com a borda `border-strong`, então uma cor muito clara ou muito escura é vista nos dois fundos. Um leitor de tela pula o ponto.
- O nome tem 14 pixels. Ele é cortado com "..." quando o lugar é estreito demais; o ponto mantém o tamanho.
- A função `isTagColor(color)` diz se um texto tem a forma `#RRGGBB`. Um app pode usá-la para checar uma cor antes de salvá-la.
- Elemento nativo principal: o `<span>`. `className`, todas as outras props e `ref` vão para ele. O atributo HTML `color` do `<span>` é substituído pela prop `color`. Ele tem `data-slot="tag"`; o ponto tem `data-slot="tag-color"` e o nome `data-slot="name"`, os nomes que os apps do boilerplate selecionam.
- O tipo `TagBadgeProps` é exportado. Ele não tem `"use client"`.

### `AppShell`

A moldura de uma página de um app, depois que a pessoa entrou: o link de pular, o menu lateral, a barra superior, uma faixa, o conteúdo e a navegação de um celular, cada um um elemento que o app dá.

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AppShell, OfflineBanner, Sidebar, TopBar, findActiveNavItem } from "@toraline.tech/ui";

const pathname = usePathname();
const [sidebarOpen, setSidebarOpen] = useState(true);
const activeItem = findActiveNavItem(sections, pathname);

<AppShell
  sidebar={
    <Sidebar
      sections={sections}
      currentPath={pathname}
      linkComponent={Link}
      open={sidebarOpen}
      onOpenChange={setSidebarOpen}
    />
  }
  topBar={<TopBar moduleLabel={activeItem?.label} pageLabel="Stock" action={<NotificationBell />} />}
  banner={<OfflineBanner offline={!isOnline} />}
  phoneNavigation={
    <>
      <BottomNav />
      {menuOpen ? <NavDrawer onClose={() => setMenuOpen(false)} /> : null}
    </>
  }
>
  {children}
</AppShell>
```

| Prop | Valores | Significado |
|---|---|---|
| `layout` | `"sidebar"`, `"mobile-first"` | `"sidebar"`: o layout acima, como na Intraweb. `"mobile-first"`: para um app feito primeiro para o celular que também funciona em um desktop (veja abaixo). Quando falta: `"sidebar"` |
| `sidebar` | Elementos | O menu lateral, por exemplo [`Sidebar`](#sidebar). Mostrado a partir de 1024 pixels, com a altura da janela, fixo no topo enquanto a página rola. Ignorado em `"mobile-first"` |
| `topBar` | Elementos | A barra no topo de uma tela pequena, por exemplo [`TopBar`](#topbar). Escondida a partir de 1024 pixels em `"sidebar"`; mostrada em toda largura em `"mobile-first"` |
| `banner` | Elementos | Uma faixa entre a barra superior e o conteúdo, por exemplo [`OfflineBanner`](#offlinebanner). Mostrada em toda largura |
| `phoneNavigation` | Elementos | A navegação de um celular, que o app dá: uma barra na parte de baixo da tela e uma gaveta com todos os apps. Escondida a partir de 1024 pixels em `"sidebar"`; mostrada em toda largura em `"mobile-first"`. Com ela, o conteúdo deixa 88 pixels abaixo de si para a barra |
| `floatingAction` | Elementos | Só em `"mobile-first"`: um [`FloatingActionButton`](#floatingactionbutton). Mostrado só com `phoneNavigation`; o AppShell dá a ele `aboveBottomNav`. Dê o próprio `FloatingActionButton`, ou um componente que repasse `aboveBottomNav` a ele |
| `bottomBar` | Elementos | Só em `"mobile-first"`: uma [`ActionBar`](#actionbar) de uma página interna, que a dá no lugar de `phoneNavigation`. Só é mostrada quando `phoneNavigation` falta, então nunca cobre o menu |
| `mainId` | Texto | O id do elemento `<main>`, o alvo do link de pular. Quando falta: `"main-content"` |
| `labels` | Um objeto | O texto: `skipToContent` ("Skip to content"). Quando falta: o padrão em inglês |
| `children` | Elementos | O conteúdo da página, dentro do elemento `<main>` |

- O link de pular ([`SkipLink`](#skiplink)) é o primeiro elemento: o primeiro Tab da página foca nele, e um toque nele move o foco para o elemento `<main>`, que tem o id `mainId` e `tabIndex={-1}`. O foco não mostra contorno nele, como na Intraweb.
- O conteúdo tem 16 pixels nas laterais e no topo (24 a partir de 768 pixels), e 20 pixels abaixo de si. Com `phoneNavigation`, o espaço abaixo do conteúdo é 88 pixels mais a área segura do celular abaixo de 1024 pixels, para a barra de baixo não cobrir nada.
- A raiz é `flex flex-1`: ela preenche o pai. O `<body>` da Intraweb é uma coluna flex com a altura da página (`min-h-full flex flex-col`).
- O app guarda o estado do menu e o dá ao `Sidebar`. Como a Intraweb escreve isso: a escolha fica no `localStorage` com a chave `intraweb.sidebar.collapsed`; sem escolha salva, o menu começa aberto só a partir de 1280 pixels (`window.matchMedia("(min-width: 80rem)").matches`). Seus `BottomNav` e `NavDrawer` ficam no app e vão em `phoneNavigation`; a gaveta é renderizada só enquanto está aberta.
- O layout `"mobile-first"` não tem menu lateral. A barra superior e `phoneNavigation` aparecem em toda largura, e a barra superior, o conteúdo e as barras de baixo ficam em uma coluna centralizada de 640 pixels, com a cor da página (`bg-page`) em volta:

```tsx
import Link from "next/link";
import { Plus } from "lucide-react";
import { AppShell, BottomNav, FloatingActionButton, TopBar } from "@toraline.tech/ui";

<AppShell
  layout="mobile-first"
  topBar={<TopBar pageLabel="Home" />}
  phoneNavigation={<BottomNav items={items} currentPath={pathname} aria-label="Main menu" linkComponent={Link} />}
  floatingAction={<FloatingActionButton icon={Plus} aria-label="Add an item" href="/new" linkComponent={Link} />}
>
  {children}
</AppShell>
```

- Em `"mobile-first"`, cada barra de baixo (`phoneNavigation`, `floatingAction`, `bottomBar`) fica em um invólucro fixo na parte de baixo da janela, com a largura da coluna, com um `transform`: o filho fixo mantém a largura da coluna em um desktop. O espaço abaixo do conteúdo é 88 pixels mais a área segura com `phoneNavigation` ou `bottomBar`, 160 pixels mais a área segura com `phoneNavigation` e `floatingAction`, e 20 pixels sem barra, então o último item nunca fica embaixo de uma barra. Uma página principal dá `phoneNavigation` e `floatingAction`; uma página interna dá `bottomBar` e deixa as duas de fora. Em `"sidebar"`, `floatingAction` e `bottomBar` são ignorados.
- Elemento nativo principal: a `<div>` mais externa. `className`, todas as outras props e `ref` vão para ela. As partes internas têm `data-slot`: `skip-link`, `sidebar`, `content`, `top-bar`, `main`, `phone-navigation`, e em `"mobile-first"` `floating-action` e `bottom-bar`; a raiz tem `data-layout="mobile-first"`. O invólucro da barra superior tem `display: contents`, então a barra fica no topo da coluna enquanto a página rola.
- Os tipos `AppShellProps`, `AppShellLabels` e `AppShellLayout` e a lista `appShellLayouts` são exportados, por exemplo `const layout: AppShellLayout = appShellLayouts[1];` (`"mobile-first"`). Não tem `"use client"`: um Server Component pode renderizá-lo, e dar a ele os elementos de cada parte.

### `ModuleShell`

O cabeçalho de um módulo de um app: o nome do módulo, o título do app atual, sua descrição e a ação principal da página.

```tsx
import { ModuleShell } from "@toraline.tech/ui";
import type { ModuleApp } from "@toraline.tech/ui";

const apps: ModuleApp[] = [
  { href: "/juno/catalog", label: "Catalog", description: "The products and their prices." },
  { href: "/juno/stock", label: "Stock", description: "What is in the store today." },
];

<ModuleShell moduleLabel="Juno management" apps={apps} currentPath={pathname} actions={<Button>New product</Button>}>
  {children}
</ModuleShell>
```

| Prop | Valores | Significado |
|---|---|---|
| `moduleLabel` | Texto | O nome do módulo, em letras maiúsculas pequenas acima do título |
| `apps` | Uma lista de `ModuleApp` | Os apps do módulo que a pessoa pode ver. Um app tem `href`, `label` e `description`. O app decide quais: a Intraweb filtra seus apps pelas permissões do usuário. Vazia: a mensagem `labels.noAccess` é mostrada no lugar do módulo |
| `currentPath` | Texto | O caminho da página em que a pessoa está. O primeiro app cujo endereço é ele, ou está acima dele, é o atual: seu `label` é o título e sua `description` a linha abaixo. Nenhum app atual: o título é `moduleLabel`, sem descrição |
| `actions` | Elementos | A ação principal da página, à direita do título. Numa tela mais estreita que 768 pixels: abaixo do título, uma abaixo da outra, com a largura da página |
| `labels` | Um objeto | O texto: `noAccess(moduleLabel)` ("You do not have access to Juno management. Talk to the management if you think it is a mistake."). Quando falta: o padrão em inglês |
| `children` | Elementos | O conteúdo da página, abaixo do cabeçalho |

- O título é um `<h1>`. Os apps em si ficam no menu lateral, não aqui.
- Sem nenhum app em `apps`, uma caixa com `labels.noAccess` é renderizada no lugar do cabeçalho e do conteúdo, como a Intraweb faz para um usuário sem as permissões do módulo.
- Elemento nativo principal: a `<div>` mais externa, nos dois estados. `className`, todas as outras props e `ref` vão para ela. As partes internas têm `data-slot`: `header`, `titles`, `module`, `title`, `description`, `actions`; a caixa sem acesso tem `data-slot="no-access"`.
- Os tipos `ModuleShellProps`, `ModuleShellLabels` e `ModuleApp` são exportados. Não tem `"use client"`.

### `TopBar`

A barra no topo de uma página numa tela pequena: os nomes do módulo e da página atuais, e as ações do app à direita.

```tsx
import { TopBar } from "@toraline.tech/ui";

<TopBar moduleLabel="Juno management" pageLabel="Catalog" action={<NotificationBell />} />
```

Uma página interna de um app feito primeiro para o celular tem a seta de voltar, o nome da página e os três pontos:

```tsx
import { Ellipsis } from "lucide-react";
import Link from "next/link";
import { IconButton, TopBar } from "@toraline.tech/ui";

<TopBar
  back={{ label: "Back to Library", href: "/library" }}
  linkComponent={Link}
  pageLabel="Karma Police"
  action={<IconButton icon={Ellipsis} aria-label="More actions" />}
/>
```

| Prop | Valores | Significado |
|---|---|---|
| `moduleLabel` | Texto | O nome do módulo atual, em letras maiúsculas pequenas acima do nome da página. Não é mostrado quando é o mesmo texto de `pageLabel` |
| `pageLabel` | Texto | O nome da página atual. Uma página principal de um app feito primeiro para o celular pode deixá-lo de fora: os botões ficam nos seus lugares |
| `action` | Elementos | O que o app põe à direita, por exemplo o sino das notificações e a foto da pessoa. Vários botões ficam numa linha, a 4 pixels um do outro |
| `leading` | Elementos | O que o app põe à esquerda, por exemplo um botão que abre um painel. Não é mostrado quando `back` é dado |
| `back` | `{ label, href }` ou `{ label, onClick }` | A seta de voltar à esquerda de uma página interna. Com `href` é um link, só com `onClick` é um `<button>`. `label` é o nome dela para um leitor de tela, por exemplo `"Back to Library"`. Tem a aparência de um IconButton ghost de 40 pixels, e a seta vira numa página da direita para a esquerda |
| `linkComponent` | Um componente. Padrão `"a"` | O componente que renderiza o link de `back`. Um app Next.js dá o `Link` de `next/link` |

- É um `<header>`, com 56 pixels de altura, que fica no topo enquanto a página rola. Os textos são cortados com três pontos quando a barra é estreita demais.
- Não tem classe de breakpoint: o [`AppShell`](#appshell) a esconde a partir de 1024 pixels, onde o menu lateral toma seu lugar. Sozinha, é mostrada em qualquer largura.
- Elemento nativo principal: o `<header>`. `className`, todas as outras props e `ref` vão para ele. As partes internas têm `data-slot`: `leading`, `back`, `titles`, `module`, `page`, `actions`.
- Com `leading` ou `back` a barra tem 8 pixels à esquerda, os mesmos da direita. Sem eles ela mantém os seus 16 pixels.
- Os tipos `TopBarProps` e `TopBarBack` são exportados. Não tem `"use client"`.

### `SkipLink`

O primeiro link de uma página, para uma pessoa que usa o teclado: fica escondido até ter o foco, e um toque nele move o foco para o elemento principal, pulando o menu.

```tsx
import { SkipLink, mainContentId } from "@toraline.tech/ui";

<SkipLink />
<main id={mainContentId} tabIndex={-1}>{children}</main>
```

| Prop | Valores | Significado |
|---|---|---|
| `href` | Texto | O endereço do link: `"#"` e o id do elemento principal. Quando falta: `"#main-content"`, a constante exportada `mainContentId` com `"#"` antes |
| `labels` | Um objeto | O texto: `skipToContent` ("Skip to content"). Quando falta: o padrão em inglês |

- Em repouso só um leitor de tela o lê. Com o foco, é um botão no canto superior esquerdo da janela, acima de tudo.
- Um toque move o foco para o elemento cujo id está em `href`, quando a página o tem, e o endereço da página não muda. O elemento precisa poder receber o foco: o [`AppShell`](#appshell) dá `tabIndex={-1}` ao seu `<main>`. Quando a página não tem esse elemento, o toque é um toque normal num link.
- Elemento nativo principal: o `<a>`. `className`, todas as outras props e `ref` vão para ele.
- Os tipos `SkipLinkProps` e `SkipLinkLabels` são exportados, com a constante `mainContentId` (`"main-content"`). Tem `"use client"`, por causa do toque; `mainContentId` e `defaultSkipLinkLabels` estão num arquivo sem ele, então um Server Component pode lê-los.

### `OfflineBanner`

A faixa que diz que o aparelho está sem conexão, abaixo da barra superior de uma página.

```tsx
import { OfflineBanner } from "@toraline.tech/ui";

<OfflineBanner offline={!isOnline} />
```

| Prop | Valores | Significado |
|---|---|---|
| `offline` | `true`, `false` | `true` quando o aparelho está sem conexão: a faixa é mostrada. `false`: nada é renderizado |
| `labels` | Um objeto | Os textos: `title` ("No connection: read only.") e `description` ("The data is from the last time each screen was opened; nothing can be saved until the internet is back."). Quando falta, ou para cada texto que falta: o padrão em inglês |

- O app dá `offline`. Como a Intraweb escreve isso: `useIsOnline()` lê o gerenciador de conexão do React Query, que escuta os eventos `online` e `offline` do navegador, então a faixa e as consultas concordam. A biblioteca não tem um hook para isso.
- É uma `<div role="status">`: um leitor de tela a lê quando aparece, sem tomar o foco. A faixa tem as cores de aviso, 16 pixels nas laterais (24 a partir de 768 pixels), e o título no peso médio.
- Elemento nativo principal: a `<div>`. `className`, todas as outras props e `ref` vão para ela. O título tem `data-slot="title"`.
- Os tipos `OfflineBannerProps` e `OfflineBannerLabels` são exportados. Não tem `"use client"`.

## Licença

MIT. O texto está no arquivo [`LICENSE`](LICENSE). Copyright (c) 2023-2026 Toraline.
