# Rolamentos

**Play here / Joga aqui: https://maningue-nice-studios.github.io/rolamentos/**

*[Português mais abaixo.](#português)*

One plank, four ball bearings and a rope. Tula Tula, Muna, Tchova, Amrekano and Bubo race down the broken pavement of Avenida Albert Luthuli in Maputo, between the potholes, the mamas' tomatoes, the credit sellers, the shoe shiner and the school kids. Choose who you ride as; the other four race you.

A small game by **Maningue Nice Studios**: Natu (Manager of the Team), Vivianne (Game Designer Lead) and Carlos (Test Lead). It began with Natu telling how kids ride these carts downhill in Maputo. The people are invented, and nobody gets hurt. It's only for the game: real streets have cars, and the cart has no brakes.

![Five carts heading down the pavement, with a pothole behind them](screenshot.png)

## Play

| | Keyboard | Phone or tablet |
|---|---|---|
| Steer | Left and right arrows, or A and D | Tilt the phone, or drag sideways |
| Brake with your sandals, or help pick up a stall | Space or down arrow | Round button (tap anywhere to pick up) |
| Pause / sound | P / M | Buttons at the top |

- **No brakes, only feet.** The sandals wear out.
- **The noise is your horn.** The faster you go, the further off people hear you and jump aside. Headphones hear nothing.
- **Knock over a stall and you help pick it up.** The third time, the mama keeps your cart.
- **Potholes slow every cart and throw it sideways**, yours and the others'. The bottle caps show a way without holes, and there is always a way past.
- Bottle caps buy a better plank, bigger bearings and tyre soles. Paint is free.
- Before the first race the game asks for your name and paints it on your cart, whoever you ride as. It is only saved in the browser, and the workshop can change it.

Tilting is on from the start on Android and has a button on the first screen and in the pause. On an iPhone, press that button and allow the sensor. Brave blocks motion sensors unless they are allowed under Settings, Site settings, Motion sensors; without a sensor the game says so and dragging still works. The numbers are `TILT` in `js/config.js`, the sums are in `js/tilt.js`.

The game follows the browser's language and has a button to change it. Nothing to install or build: open `index.html`. For GitHub Pages: Settings, Pages, Deploy from a branch, `main`, `/ (root)`.

## Counting visits

Visits are counted with [GoatCounter](https://www.goatcounter.com), without cookies: how many people open the game, press play and reach the end of a race. The player's name is never sent. It is set up in [`visits.js`](https://github.com/maningue-nice-studios/maningue-nice-studios.github.io/blob/main/visits.js) on the studio page, and the game plays the same without it.

## For testing

`js/config.js` holds the numbers that set the difficulty. The rules in `js/sim.js` run without a browser:

```
node --test tests/*.test.js
node tests/players.js      # pretend players, from no steering to good, on all three descents
```

## Guessed, for the team to check

- Avenida Albert Luthuli is a real avenue in Alto Maé, but the houses, the slope and the view of the bay and the Katembe bridge are made up. No photos of it were used.
- Natu gave the five names, Tula Tula's blue locks, Muna's build and small bald patch, Tchova's light skin and cap, and Bubo without hair. Everything else about how the kids look is a placeholder (`KIDS` in `js/config.js`).
- How the carts are built, what the stalls sell and cost, and the school uniforms.
- What people shout: the `SHOUTS` list in `js/texts.js`, including the Changana lines.
- The Portuguese spelling is the one from before the 1990 agreement, as in the studio's other games.

A licence has not been chosen yet. All pictures, sounds and music are made by the code here. Fonts: Bowlby One and Barlow Semi Condensed (SIL Open Font License, in `fonts/`).

## Português

Uma tábua, quatro rolamentos e uma corda. Desce a Avenida Albert Luthuli, em Maputo, com a Tula Tula, o Muna, o Tchova, Amrekano ou Bubo, contra os outros quatro. Foge dos buracos e não deites abaixo os tomates da mamã.

Guia com as setas, ou com A e D, e trava com o Espaço: são as sandálias, e gastam-se. No telemóvel, arrasta o dedo para os lados e usa o botão redondo para travar. Quanto mais depressa fores, mais longe te ouvem e saltam para o lado. Se derrubares uma banca, ajudas a apanhar tudo; à terceira, a mamã fica com o carrinho. As pessoas são inventadas e ninguém se magoa. É só no jogo: na rua a sério há carros, e o carrinho não tem travões.
