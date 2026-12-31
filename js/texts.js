// Every word in the game, in Portuguese and in English. Keep both complete: tests/ checks it.
(function (root) {
  const TEXT = {
    pt: {
      place: 'Avenida Albert Luthuli, Maputo',
      pitch: 'Uma tábua, quatro rolamentos e uma corda. Desce a Albert Luthuli até à Baixa, foge dos buracos e não deites abaixo os tomates da mamã.',
      play: 'Descer', other: 'English', otherLabel: 'Change to English', how: 'Como se joga', close: 'Fechar', workshop: 'Oficina', quit: 'Voltar ao início',
      again: 'Outra vez', next: 'Próxima descida', resume: 'Continuar', paused: 'Pausa', pause: 'Pausa', soundOn: 'Ligar o som', soundOff: 'Desligar o som',
      levels: ['De manhã', 'Ao meio-dia', 'Ao fim da tarde'], levelNote: ['A rua ainda está a acordar.', 'Hora da saída da escola.', 'Toda a gente volta para casa.'],
      locked: 'Chega ao fim da descida anterior', best: 'Melhor: {n}',
      how1: 'Guia com a corda', how1b: 'O carrinho escorrega um bocado antes de virar. Vira cedo.',
      how2: 'Trava com as sandálias', how2b: 'Não há travões. As solas gastam-se, por isso poupa-as.',
      how3: 'O barulho abre caminho', how3b: 'Quanto mais depressa fores, mais longe te ouvem e saltam para o lado. Quem leva auscultadores não ouve nada.',
      how4: 'Não derrubes as bancas', how4b: 'Se derrubares, ajudas a apanhar tudo. À terceira, a mamã fica com o carrinho.',
      how5: 'Foge dos buracos', how5b: 'Tiram-te velocidade e atiram-te para o lado, a ti e aos outros. As tampinhas mostram um caminho sem buracos.', who: 'Quem desce?', hHole: 'Buraco! Procura o lado bom do passeio.',
      keys: 'Teclado: setas ou A e D para guiar, Espaço ou seta para baixo para travar, P para pausar, M para o som.',
      touch: 'Telemóvel: inclina-o ou arrasta o dedo para os lados para guiar, e carrega no botão para travar.', tiltOn: 'Inclinar: sim', tiltOff: 'Inclinar: não', tiltNone: 'O sensor de movimento está desligado neste browser, por isso guia com o dedo. Para o ligar no Brave ou no Chrome: Definições, Definições do site, Sensores de movimento. Depois abre o jogo outra vez. No iPhone, abre-o outra vez e permite o sensor.', hTiltNone: 'Sem sensor de movimento: arrasta o dedo para guiar.', hSteerTilt: 'Inclina o telemóvel para guiar. O botão trava.',
      safe: 'Só no jogo: na rua a sério há carros, e o carrinho não tem travões.',
      brake: 'Travar', helpBtn: 'Apanha!', of: 'de 5', soles: 'Sandálias', caps: 'Tampinhas', strikes: 'Bancas derrubadas',
      go: 'Já!', hSteer: 'Setas para guiar, Espaço para travar com as sandálias.', hSteerTouch: 'Arrasta o dedo para guiar. O botão trava.',
      hHear: 'Ouviram-te! Quanto mais depressa, mais longe te ouvem.', hPhones: 'Auscultadores: este não te ouve!', hHelp: 'Carrega em Espaço sem parar para ajudar a apanhar!', hHelpTouch: 'Toca sem parar para ajudar a apanhar!',
      hWorn: 'As sandálias gastaram-se! Agora travas descalço.', hTwo: 'Mais uma banca e ficas sem carrinho!', fClose: 'Que fina! +{n}', fFly: 'Voa!',
      wonTitle: ['Primeiro lugar!', 'Segundo lugar!', 'Terceiro lugar!', 'Quarto lugar!', 'Chegaste em último!'], wonSub: ['Lá em baixo toda a gente quer ver o teu carrinho.', 'Foi por pouco. Na próxima é teu.', 'Nada mau, mas o carrinho pede uma afinação.', 'Os buracos custam caro. Procura o lado bom do passeio.', 'O importante é chegar com o carrinho inteiro.'],
      lostTitle: 'A mamã ficou com o carrinho', lostSub: 'Três bancas são três bancas. Amanhã pedes desculpa e ela devolve-to.',
      rTime: 'Tempo', rTop: 'Velocidade máxima', rCaps: 'Tampinhas ganhas', rBest: 'Novo recorde!', opened: 'Abriu-se uma descida nova: {n}.',
      wTitle: 'Oficina', wHave: 'Tens {n} tampinhas', wPlank: 'Tábua', wPlankB: 'Vira mais depressa e escorrega menos.', wBearing: 'Rolamentos', wBearingB: 'Andam mais e ouvem-se mais longe.', wSoles: 'Solas de pneu', wSolesB: 'As sandálias duram mais.',
      wPaint: 'Pintura', askTitle: 'Como te chamas?', askNote: 'O teu nome vai no carrinho, seja quem for que escolheres. Se deixares vazio, fica o nome de quem escolheste. Só fica guardado neste aparelho, e podes mudá-lo na oficina.', wName: 'O teu nome no carrinho', wMax: 'Completo', buy: 'Trocar por {n}', 
      credits: 'Um jogo da Maningue Nice Studios: Natu, chefe da equipa; Vivianne, responsável pelo design; Carlos, responsável pelos testes. As pessoas são inventadas e ninguém se magoa.'
    },
    en: {
      place: 'Avenida Albert Luthuli, Maputo',
      pitch: 'One plank, four ball bearings and a rope. Ride down Albert Luthuli to the Baixa, dodge the potholes and don’t knock over the mama’s tomatoes.',
      play: 'Ride', other: 'Português', otherLabel: 'Mudar para português', how: 'How to play', close: 'Close', workshop: 'Workshop', quit: 'Back to the start',
      again: 'Again', next: 'Next descent', resume: 'Carry on', paused: 'Paused', pause: 'Pause', soundOn: 'Turn sound on', soundOff: 'Turn sound off',
      levels: ['Morning', 'Midday', 'Late afternoon'], levelNote: ['The street is still waking up.', 'School is out.', 'Everyone is heading home.'],
      locked: 'Finish the descent before this one', best: 'Best: {n}',
      how1: 'Steer with the rope', how1b: 'The cart slides a little before it turns. Turn early.',
      how2: 'Brake with your sandals', how2b: 'There are no brakes. The soles wear out, so save them.',
      how3: 'The noise clears the way', how3b: 'The faster you go, the further off people hear you and jump aside. Anyone wearing headphones hears nothing.',
      how4: 'Don’t knock over the stalls', how4b: 'If you do, you help pick everything up. The third time, the mama keeps your cart.',
      how5: 'Dodge the potholes', how5b: 'They cost you speed and throw you sideways, you and the others. The bottle caps show a way without holes.', who: 'Who’s riding?', hHole: 'Pothole! Look for the good side of the pavement.',
      keys: 'Keyboard: arrows or A and D to steer, Space or the down arrow to brake, P to pause, M for sound.',
      touch: 'Phone: tilt it or drag your finger sideways to steer, and hold the button to brake.', tiltOn: 'Tilt: on', tiltOff: 'Tilt: off', tiltNone: 'The motion sensor is off in this browser, so steer with your finger. To turn it on in Brave or Chrome: Settings, Site settings, Motion sensors. Then open the game again. On an iPhone, open it again and allow the sensor.', hTiltNone: 'No motion sensor: drag your finger to steer.', hSteerTilt: 'Tilt the phone to steer. The button brakes.',
      safe: 'Only in the game: real streets have cars, and the cart has no brakes.',
      brake: 'Brake', helpBtn: 'Pick up!', of: 'of 5', soles: 'Sandals', caps: 'Bottle caps', strikes: 'Stalls knocked over',
      go: 'Go!', hSteer: 'Arrows to steer, Space to brake with your sandals.', hSteerTouch: 'Drag your finger to steer. The button brakes.',
      hHear: 'They heard you! The faster you go, the further it carries.', hPhones: 'Headphones: this one can’t hear you!', hHelp: 'Keep tapping Space to help pick it all up!', hHelpTouch: 'Keep tapping to help pick it all up!',
      hWorn: 'Your sandals are worn out! You’re braking barefoot now.', hTwo: 'One more stall and you lose the cart!', fClose: 'So close! +{n}', fFly: 'Fly!',
      wonTitle: ['First place!', 'Second place!', 'Third place!', 'Fourth place!', 'You came last!'], wonSub: ['Everyone at the bottom wants a look at your cart.', 'So close. The next one is yours.', 'Not bad, but the cart could use some work.', 'Potholes cost you. Look for the good side of the pavement.', 'What counts is arriving with the cart in one piece.'],
      lostTitle: 'The mama kept your cart', lostSub: 'Three stalls are three stalls. Say sorry tomorrow and she’ll give it back.',
      rTime: 'Time', rTop: 'Top speed', rCaps: 'Bottle caps won', rBest: 'New record!', opened: 'A new descent is open: {n}.',
      wTitle: 'Workshop', wHave: 'You have {n} bottle caps', wPlank: 'Plank', wPlankB: 'Turns quicker and slides less.', wBearing: 'Bearings', wBearingB: 'They roll faster and carry further.', wSoles: 'Tyre soles', wSolesB: 'Your sandals last longer.',
      wPaint: 'Paint', askTitle: 'What\'s your name?', askNote: 'Your name goes on the cart, whoever you ride as. Leave it empty to use the name of the kid you picked. It is only saved on this device, and you can change it in the workshop.', wName: 'Your name on the cart', wMax: 'Complete', buy: 'Swap for {n}', 
      credits: 'A game by Maningue Nice Studios: Natu, Manager of the Team; Vivianne, Game Designer Lead; Carlos, Test Lead. The people are invented, and nobody gets hurt.'
    }
  };
  // What people shout in the street. Always in the street's own words; English players get the meaning underneath.
  // For Natu to check: written by Claude, not heard on a real street. [words, English, where from]
  const SHOUTS = {
    jump: [['Xiii!', 'Whoa!'], ['Olha os rolamentos!', 'Here come the bearings!'], ['Aí vêm eles!', 'Here they come!'], ['Famba, famba!', 'Go, go!', 'Changana'], ['Eish, estes miúdos!', 'Eish, these kids!'], ['Sai, sai, sai!', 'Move, move!']],
    bump: [['Ei, devagar!', 'Hey, slow down!'], ['Hê, mufana!', 'Hey, boy!', 'Changana'], ['Assim não, pá!', 'Not like that!']],
    crash: [['Os meus produtos!', 'My goods!'], ['Apanha tudo, faz favor!', 'Pick it all up, please!'], ['Outra vez?!', 'Again?!']],
    lost: [['Acabou! O carrinho fica comigo.', 'That’s it! The cart stays with me.']],
    helped: [['Khanimambo. Vai devagar!', 'Thank you. Go slowly!', 'Changana'], ['Está bem, podes ir.', 'All right, off you go.']],
    hole: [['Ai, buraco!', 'Ouch, pothole!'], ['Xi, esta rua!', 'Oh, this street!'], ['Mais um buraco!', 'Another pothole!']],
    finish: [['Maningue nice!', 'Very nice!']]
  };
  root.TEXT = TEXT; root.SHOUTS = SHOUTS;
  if (typeof module !== 'undefined') module.exports = { TEXT, SHOUTS };
})(typeof window !== 'undefined' ? window : globalThis);
