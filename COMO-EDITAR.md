# Como editar o site da VOLT (guia rápido, sem programação)

Você só precisa de um editor de texto (Bloco de Notas, VS Code ou o editor do próprio GitHub).
Depois de salvar e enviar para o GitHub, a Vercel publica sozinha em cerca de 1 minuto.

---

## 1. Trocar um texto

1. Abra `index.html`.
2. Aperte **Ctrl + F** e procure a frase que quer mudar (ex.: `Supere`).
3. Troque **só o texto** entre as tags. Não apague nada que esteja entre `<` e `>`.

Exemplo — mudar o título do topo:

```html
Supere<br/>
seus <span class="text-[var(--primary-color)]">limites.</span>
```

- `<br/>` = quebra de linha.
- O que está dentro do `<span ...>` fica **vermelho** e dá um "choque" elétrico ao aparecer.

## 2. Trocar as cores

Abra `assets/volt-energia.css`. Logo no começo há o **PAINEL DE CORES**:

```css
--primary-color: #e10600;   /* Vermelho principal */
```

Troque o código (ex.: `#e10600` → `#ffcc00` para amarelo) e salve.
Botões, destaques, faixa, raios, brilhos e cursor mudam juntos automaticamente.

Para deixar a faixa vermelha reta, troque `--vz-faixa-inclinacao: -1.6deg;` por `0deg`.

## 3. Ligar ou desligar efeitos

Abra `assets/volt-energia.js`. No topo há a lista `VOLT_EFEITOS`:

```js
abertura: false,           // Tela de abertura com o raio da VOLT (true = liga)
cursorPersonalizado: false,// Anel vermelho que segue o mouse (true = liga)
velocidade: 1              // 0.7 = mais calmo · 1.3 = mais rápido
```

Troque `true` por `false` para desligar. Não mexa no resto do arquivo.

## 4. Colocar um efeito em outro lugar

Qualquer elemento do `index.html` pode receber um efeito com `data-efeito="..."` dentro da tag:

| Efeito | O que faz | Onde já está |
|---|---|---|
| `texto` | Título entra palavra por palavra | Títulos grandes |
| `revelar-imagem` | Foto abre como cortina | Desligado (opcional) |
| `tilt` | Cartão inclina em 3D com o mouse | Cartões das modalidades |
| `borda-animada` | Borda vermelha girando | Plano Trimestral |
| `lista` | Itens entram um após o outro | Lista 01–04 da Experiência |
| `deslizar` | Texto desliza ao rolar | "Disciplina não é tendência" |
| `parallax` | Foto de fundo com profundidade | Fundo da Aula experimental |

Exemplo: `<h2 data-efeito="texto" class="...">`. Dois efeitos juntos: `data-efeito="tilt revelar-imagem"`.
Para tirar um efeito, apague o `data-efeito="..."`.

## 5. WhatsApp

Em `assets/app.js`, preencha `const WHATSAPP_NUMBER = '5511999999999';` (DDI 55 + DDD + número).

---

**Acessibilidade:** quem ativou "reduzir movimento" no celular/computador vê o site sem animações, automaticamente.
