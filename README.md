# Rolamentos

**Play here / Joga aqui: https://maningue-nice-studios.github.io/rolamentos/**

*[Português mais abaixo.](#português)*

One plank, four ball bearings and a rope. Race three other kids down a busy concrete pavement in Maputo, between the mamas' tomatoes, the credit sellers, the shoe shiner and the school kids.

A small game by **Maningue Nice Studios**: Natu (Manager of the Team), Vivianne (Game Designer Lead) and Carlos (Test Lead). It began with Natu telling how kids ride these carts downhill in Maputo. The people and shops are invented, and nobody gets hurt. It's only for the game: real streets have cars, and the cart has no brakes.

![Four carts heading down the pavement](screenshot.png)

## Play

| | Keyboard | Phone or tablet |
|---|---|---|
| Steer | Left and right arrows, or A and D | Drag sideways |
| Brake with your sandals, or help pick up a stall | Space or down arrow | Round button (tap anywhere to pick up) |
| Pause / sound | P / M | Buttons at the top |

- **No brakes, only feet.** The sandals wear out.
- **The noise is your horn.** The faster you go, the further off people hear you and jump aside. Headphones hear nothing.
- **Knock over a stall and you help pick it up.** The third time, the mama keeps your cart.
- Bottle caps buy a better plank, bigger bearings and tyre soles. Paint and a name on the back are free.

The game follows the browser's language and has a button to change it. Nothing to install or build: open `index.html`. For GitHub Pages: Settings, Pages, Deploy from a branch, `main`, `/ (root)`.

## For testing

`js/config.js` holds the numbers that set the difficulty. The rules in `js/sim.js` run without a browser:

```
node --test tests/*.test.js
node tests/players.js      # pretend players, from no steering to good, on all three descents
```

## Guessed, for the team to check

- The street is made up: no real street has been named yet. So are the bay and the Katembe bridge at the bottom of the hill.
- How the carts are built, what the stalls sell and cost, and the school uniforms.
- What people shout: the `SHOUTS` list in `js/texts.js`, including the Changana lines.
- The Portuguese spelling is the one from before the 1990 agreement, as in the studio's other games.

A licence has not been chosen yet. All pictures, sounds and music are made by the code here. Fonts: Bowlby One and Barlow Semi Condensed (SIL Open Font License, in `fonts/`).

## Português

Uma tábua, quatro rolamentos e uma corda. Desce um passeio movimentado de Maputo contra outros três miúdos, sem deitar abaixo os tomates da mamã.

Guia com as setas, ou com A e D, e trava com o Espaço: são as sandálias, e gastam-se. No telemóvel, arrasta o dedo para os lados e usa o botão redondo para travar. Quanto mais depressa fores, mais longe te ouvem e saltam para o lado. Se derrubares uma banca, ajudas a apanhar tudo; à terceira, a mamã fica com o carrinho. As pessoas e as lojas são inventadas e ninguém se magoa. É só no jogo: na rua a sério há carros, e o carrinho não tem travões.
