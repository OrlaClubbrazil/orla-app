/* BANCO DE EXERCÍCIOS E TREINOS da consultoria. Usado pela tela e pelo Apps Script (colar como Banco.gs). */
const EM_PE = { t: 180, l1: [0, 0], a1: [0, 0] };
const EX = {
  /* mobilidade */
  gatocamelo: { nome: 'Gato-camelo', como: ['Quatro apoios: mãos abaixo dos ombros, joelhos abaixo do quadril.', 'Arredonde a coluna levando o queixo ao peito.', 'Depois estenda a coluna olhando levemente à frente. Movimento lento, com a respiração.'], cuidado: 'Amplitude confortável, sem forçar a lombar.',
    poses: [{ p: [42, 71], t: 100, cv: 6, hd: -45, l1: [0, -90], pe1: -90, a1: [2, 2] }, { p: [42, 71], t: 100, cv: -5, hd: 35, l1: [0, -90], pe1: -90, a1: [2, 2] }], seg: 4 },
  avancorot: { nome: 'Avanço com rotação torácica', como: ['Passo longo à frente, joelho de trás perto do chão.', 'Mãos no chão por dentro do pé da frente.', 'Gire o tronco e leve o braço do lado da perna da frente para o alto. Volte e repita.'], cuidado: 'O giro vem da parte alta das costas; o quadril fica estável.',
    poses: [{ anc: ['F1', 76, 92], t: 115, l1: [80, -5], l2: [-12, -88], pe2: -90, a1: [5, 5], a2: [5, 5] }, { anc: ['F1', 76, 92], t: 125, hd: 15, l1: [80, -5], l2: [-12, -88], pe2: -90, a1: [175, 175], a2: [5, 5] }], seg: 3.6 },
  agachprofundo: { nome: 'Agachamento profundo com alcance', como: ['Pés na largura do quadril ou um pouco mais.', 'Desça até onde conseguir com o calcanhar no chão e o peito aberto.', 'Lá embaixo, leve os braços acima da cabeça e volte.'], cuidado: 'Se o calcanhar sair do chão, desça menos ou apoie as mãos em algo.',
    poses: [{ anc: ['F1', 64, 92], t: 150, l1: [100, -30], a1: [75, 100] }, { anc: ['F1', 64, 92], t: 165, l1: [100, -30], a1: [172, 175] }], seg: 3.6 },
  ombrotoalha: { nome: 'Passagem de ombro com toalha ou bastão', como: ['Segure a toalha esticada com as mãos bem afastadas.', 'Com os braços estendidos, leve-a da frente do quadril até acima da cabeça e, se possível, para trás.', 'Volte devagar.'], cuidado: 'Afaste mais as mãos se o ombro travar. Sem dor.',
    eq: [{ t: 'bastao' }], poses: [{ ...EM_PE, a1: [30, 30] }, { ...EM_PE, a1: [200, 200] }], seg: 3.4 },
  pendulo: { nome: 'Pêndulo de perna', como: ['Em pé, apoie a mão numa parede ou poste.', 'Balance a perna de livre à frente e atrás, aumentando a amplitude aos poucos.', 'Troque de perna.'], cuidado: 'Tronco alto; quem se move é o quadril.',
    cena: [{ t: 'parede', x: 90 }], poses: [{ anc: ['F2', 60, 92], t: 180, l2: [0, 0], l1: [55, 15], a1: { alvo: [90, 56] } }, { anc: ['F2', 60, 92], t: 180, l2: [0, 0], l1: [-35, -40], a1: { alvo: [90, 56] } }], seg: 1.8 },
  /* ativação */
  ponte: { nome: 'Ponte de glúteo', como: ['Deitado de barriga para cima, joelhos dobrados, pés apoiados.', 'Empurre o chão com os calcanhares e suba o quadril até alinhar joelho, quadril e ombro.', 'Segure 1 a 2 segundos em cima e desça controlando.'], cuidado: 'Suba com o glúteo, sem arquear a lombar.',
    poses: [{ anc: ['F1', 80, 92], t: -90, l1: [125, 35], a1: [90, 90] }, { anc: ['F1', 80, 92], t: -60, hd: -30, l1: [100, 0], a1: [90, 90] }] },
  deadbug: { nome: 'Dead bug', como: ['Deitado, braços apontando para o teto, quadril e joelhos a 90 graus.', 'Estenda um braço para trás e a perna oposta à frente, perto do chão.', 'Volte e troque de lado. Lombar sempre encostada no chão.'], cuidado: 'Se a lombar descolar, faça menor a amplitude.',
    poses: [{ p: [64, 86], t: -90, l1: [180, 90], l2: [180, 90], a1: [180, 180], a2: [180, 180] }, { p: [64, 86], t: -90, l1: [100, 95], l2: [180, 90], a1: [-100, -100], a2: [180, 180] }], seg: 3.2 },
  birddog: { nome: 'Perdigueiro (bird dog)', como: ['Quatro apoios, coluna neutra.', 'Estenda um braço à frente e a perna oposta para trás, até a linha do tronco.', 'Segure 2 segundos, volte e troque.'], cuidado: 'Quadril parado, sem girar para o lado.',
    poses: [{ p: [42, 71], t: 100, l1: [0, -90], l2: [0, -90], pe1: -90, a1: [2, 2], a2: [2, 2] }, { p: [42, 71], t: 100, l1: [0, -90], l2: [-92, -92], pe1: -90, a1: [95, 95], a2: [2, 2] }], seg: 3.4 },
  prancha: { nome: 'Prancha', como: ['Antebraços no chão, cotovelos abaixo dos ombros.', 'Corpo em linha reta da cabeça aos calcanhares.', 'Contraia abdômen e glúteos e respire normalmente.'], cuidado: 'Quadril nem alto nem caído. Iniciante pode apoiar os joelhos.',
    poses: [{ anc: ['E1', 66, 89], t: 102, l1: [-78, -78], pe1: 10, a1: [0, 90] }] },
  ybrucos: { nome: 'Y de bruços', como: ['Deitado de bruços, braços estendidos à frente em Y, polegares para cima.', 'Tire os braços do chão juntando as escápulas para baixo e para trás.', 'Segure 2 segundos e desça.'], cuidado: 'Pescoço longo, olhar para o chão.',
    poses: [{ p: [52, 88], t: 90, l1: [-90, -90], pe1: 0, a1: [100, 100] }, { p: [52, 88], t: 95, hd: 5, l1: [-90, -90], pe1: 0, a1: [122, 122] }], seg: 2.6 },
  skipping: { nome: 'Skipping (corrida no lugar)', como: ['Corrida no lugar elevando os joelhos até perto da altura do quadril.', 'Braços acompanham, opostos às pernas.', 'Apoio na ponta dos pés, ritmo constante.'], cuidado: 'Iniciante: marcha rápida, sem impacto.',
    poses: [{ p: [60, 54], t: 178, l1: [95, 0], l2: [0, 0], a1: [-35, 60], a2: [35, 150] }, { p: [60, 54], t: 178, l1: [0, 0], l2: [95, 0], a1: [35, 150], a2: [-35, 60] }], seg: 1 },
  /* parte principal: joelho */
  agachamento: { nome: 'Agachamento goblet', base: 'Agachamento', como: ['Segure o halter ou kettlebell junto ao peito.', 'Pés na largura dos ombros. Desça levando o quadril para trás e para baixo, joelhos na direção dos pés.', 'Suba empurrando o chão, tronco firme.'], cuidado: 'Calcanhar no chão e joelho alinhado com o pé.',
    eq: [{ t: 'kb', d: [3, 0] }], poses: [{ anc: ['F1', 64, 92], t: 180, l1: [0, 0], a1: [20, 165] }, { anc: ['F1', 64, 92], t: 140, l1: [80, -25], a1: [50, 170] }] },
  agachlivre: { nome: 'Agachamento livre', base: 'Agachamento', como: ['Pés na largura dos ombros.', 'Desça levando o quadril para trás e os braços à frente para equilibrar.', 'Suba empurrando o chão.'], cuidado: 'Calcanhar no chão e joelho alinhado com o pé.',
    poses: [{ anc: ['F1', 64, 92], t: 180, l1: [0, 0], a1: [0, 0] }, { anc: ['F1', 64, 92], t: 140, l1: [80, -25], a1: [85, 85] }] },
  bulgaro: { nome: 'Agachamento búlgaro', base: 'Agachamento', como: ['Peito do pé de trás apoiado num banco, cama ou cadeira.', 'Desça o joelho de trás em direção ao chão, tronco levemente inclinado à frente.', 'Suba empurrando com a perna da frente. Faça todas de um lado e troque.'], cuidado: 'Se faltar equilíbrio, segure numa parede.',
    cena: [{ t: 'banco', x: 24, y: 76, w: 24 }], poses: [{ anc: ['F1', 80, 92], t: 175, l1: [10, 0], l2: { alvo: [42, 73] }, pe2: -60 }, { anc: ['F1', 80, 92], t: 160, l1: [75, -12], l2: { alvo: [42, 73] }, pe2: -60 }] },
  afundo: { nome: 'Afundo', base: 'Agachamento', como: ['Base dividida: um pé à frente, outro atrás na ponta.', 'Desça os dois joelhos até o de trás chegar perto do chão.', 'Suba e repita. Depois troque a perna.'], cuidado: 'Joelho da frente alinhado com o pé.',
    poses: [{ anc: ['F1', 72, 92], t: 180, l1: [22, -6], l2: { alvo: [40, 87] }, pe2: 45 }, { anc: ['F1', 72, 92], t: 178, l1: [78, -8], l2: { alvo: [40, 87] }, pe2: 45 }] },
  stepup: { nome: 'Subida no banco', base: 'Agachamento', como: ['Pé inteiro apoiado no banco (ou degrau firme).', 'Suba empurrando com a perna de cima, sem tomar impulso com a de baixo.', 'Desça controlando. Faça todas de um lado e troque.'], cuidado: 'Banco firme e estável. Comece baixo.',
    cena: [{ t: 'caixa', x: 60, y: 74, w: 30 }], poses: [{ p: [52, 54], t: 172, l2: [0, 0], l1: { alvo: [68, 72] }, pe1: 90 }, { p: [68, 34], t: 180, l2: [-15, -40], l1: { alvo: [68, 72] } }], seg: 3 },
  agachsalto: { nome: 'Agachamento com salto', base: 'Agachamento', como: ['Desça como no agachamento.', 'Suba explodindo e saia do chão.', 'Aterrisse macio, dobrando quadril e joelhos, e já emende a próxima.'], cuidado: 'Iniciante: troque por agachamento rápido sem salto.',
    poses: [{ anc: ['F1', 64, 92], t: 140, l1: [80, -25], a1: [-30, -20] }, { anc: ['F1', 64, 82], t: 178, l1: [-3, 5], pe1: 30, a1: [170, 172] }], seg: 1.5 },
  /* parte principal: quadril */
  terra: { nome: 'Levantamento terra', base: 'Levantamento terra', como: ['Barra (ou halteres) junto às canelas, pés na largura do quadril.', 'Quadril para trás, coluna neutra, braços esticados.', 'Suba empurrando o chão e estendendo o quadril; desça levando o quadril para trás.'], cuidado: 'A carga desce rente ao corpo. Coluna neutra o tempo todo.',
    eq: [{ t: 'anilha', d: [0, 3] }], poses: [{ anc: ['F1', 62, 92], t: 180, l1: [0, 0], a1: [0, 0] }, { anc: ['F1', 62, 92], t: 125, l1: [70, -20], a1: [-12, -12] }], seg: 3.2 },
  terrauni: { nome: 'Terra unilateral', base: 'Levantamento terra', como: ['Apoie o peso numa perna, joelho levemente dobrado.', 'Incline o tronco à frente enquanto a outra perna vai para trás, em linha com o tronco.', 'Volte estendendo o quadril. Faça todas de um lado e troque.'], cuidado: 'Quadril alinhado, sem abrir para o lado. Pode tocar uma parede para equilibrar.',
    poses: [{ anc: ['F1', 60, 92], t: 180, l1: [0, 0], l2: [0, 0], a1: [0, 0] }, { anc: ['F1', 60, 92], t: 96, l1: [8, -2], l2: [-84, -84], pe2: 0, a1: [0, 0] }], seg: 3.2 },
  hipthrust: { nome: 'Hip thrust', base: 'Hip thrust', como: ['Parte de cima das costas apoiada no banco, pés firmes no chão.', 'Carga (barra ou halter) apoiada no quadril.', 'Suba o quadril até alinhar com joelhos e ombros, queixo recolhido. Desça controlando.'], cuidado: 'Em cima, a canela fica na vertical. Use proteção na barra.',
    cena: [{ t: 'banco', x: 20, y: 74, w: 24 }], eq: [{ t: 'anilha', j: 'P', d: [0, -9] }],
    poses: [{ p: [62, 86], t: -121, hd: 40, l1: { alvo: [84, 91] }, a1: { alvo: [60, 79], dob: 1 } }, { p: [65, 73], t: -90, hd: 15, l1: { alvo: [84, 91] }, a1: { alvo: [63, 66], dob: 1 } }], seg: 3 },
  hipthrustuni: { nome: 'Hip thrust unilateral', base: 'Hip thrust', como: ['Costas apoiadas no banco, sofá ou beirada da cama.', 'Um pé no chão, a outra perna estendida.', 'Suba o quadril com a perna de apoio e desça controlando. Troque de lado.'], cuidado: 'Quadril nivelado, sem cair para o lado da perna livre.',
    cena: [{ t: 'banco', x: 20, y: 74, w: 24 }], poses: [{ p: [62, 86], t: -121, hd: 40, l1: { alvo: [84, 91] }, l2: [128, 128], a1: [-60, -60] }, { p: [65, 73], t: -90, hd: 15, l1: { alvo: [84, 91] }, l2: [90, 90], a1: [-60, -60] }], seg: 3 },
  kbswing: { nome: 'Kettlebell swing', base: 'Levantamento terra', como: ['Kettlebell entre as pernas, quadril para trás como no terra.', 'Estenda o quadril com força: o sino sobe até a altura do peito pelo impulso.', 'Deixe descer e já leve o quadril para trás de novo.'], cuidado: 'Quem levanta é o quadril, não os braços. Coluna neutra.',
    eq: [{ t: 'kb', d: [0, 4] }], poses: [{ anc: ['F1', 60, 92], t: 122, l1: [35, -10], a1: [-15, -15] }, { anc: ['F1', 60, 92], t: 182, l1: [0, 0], a1: [90, 90] }], seg: 1.6 },
  /* parte principal: empurrada */
  supino: { nome: 'Supino com halteres', base: 'Supino', como: ['Deitado no banco, pés firmes no chão, escápulas apoiadas.', 'Desça os halteres ao lado do peito, cotovelos a uns 45 graus do tronco.', 'Empurre de volta até estender os braços.'], cuidado: 'Controle a descida; ombros longe das orelhas.',
    cena: [{ t: 'banco', x: 24, y: 74, w: 46 }], eq: [{ t: 'halter' }], poses: [{ p: [58, 70], t: -90, l1: { alvo: [80, 91] }, a1: [180, 180] }, { p: [58, 70], t: -90, l1: { alvo: [80, 91] }, a1: [62, 180] }] },
  flexao: { nome: 'Flexão de braço', base: 'Supino', como: ['Mãos um pouco mais abertas que os ombros, corpo em linha reta.', 'Desça o peito em direção ao chão, cotovelos a uns 45 graus.', 'Empurre o chão e volte.'], cuidado: 'Sem deixar o quadril cair. Iniciante: joelhos no chão ou mãos num banco.',
    poses: [{ p: [55, 74], t: 113, l1: [-67, -67], pe1: 30, a1: { alvo: [79, 91] } }, { p: [58, 85], t: 96, l1: [-84, -84], pe1: 30, a1: { alvo: [79, 91] } }] },
  flexaoinclinada: { nome: 'Flexão inclinada', base: 'Supino', como: ['Mãos apoiadas num banco, cama ou degrau firme.', 'Corpo em linha reta, desça o peito até perto do apoio.', 'Empurre e volte. Quanto mais alto o apoio, mais fácil.'], cuidado: 'Apoio que não escorregue.',
    cena: [{ t: 'caixa', x: 70, y: 74, w: 24 }], poses: [{ p: [60.5, 63.5], t: 132, l1: [-48, -48], pe1: 30, a1: { alvo: [82, 73] } }, { p: [66, 72.5], t: 115, l1: [-65, -65], pe1: 30, a1: { alvo: [82, 73] } }] },
  desenvolvimento: { nome: 'Desenvolvimento com halteres', como: ['Em pé, halteres na altura dos ombros.', 'Empurre para cima até estender os braços, sem arquear a lombar.', 'Desça controlando até os ombros.'], cuidado: 'Abdômen e glúteos firmes. Na falta de halter, use mochila ou garrafas.',
    eq: [{ t: 'halter' }], poses: [{ anc: ['F1', 60, 92], t: 180, l1: [0, 0], a1: [25, 178] }, { anc: ['F1', 60, 92], t: 180, l1: [0, 0], a1: [178, 178] }] },
  flexaopike: { nome: 'Flexão pike', como: ['Mãos e pés no chão, quadril alto formando um V invertido.', 'Dobre os cotovelos levando a cabeça em direção ao chão, à frente das mãos.', 'Empurre de volta.'], cuidado: 'Para avançados. Ombro sem dor; desça só até onde controla.',
    poses: [{ p: [56, 55], t: 62, l1: { alvo: [36, 89] }, pe1: 30, a1: { alvo: [80, 91] } }, { p: [57, 58], t: 42, l1: { alvo: [36, 89] }, pe1: 30, a1: { alvo: [80, 91] } }] },
  arremessopeito: { nome: 'Arremesso de medicine ball na parede', como: ['De frente para a parede, bola junto ao peito.', 'Arremesse com força estendendo os braços.', 'Pegue no rebote e repita. Pode trocar por bola no chão se não houver parede.'], cuidado: 'Bola de peso leve a moderado; a ideia é velocidade.',
    cena: [{ t: 'parede', x: 106 }], eq: [{ t: 'bola', d: [4, 0] }], poses: [{ anc: ['F1', 60, 92], t: 176, l1: [5, 0], a1: [40, 150] }, { anc: ['F1', 60, 92], t: 168, l1: [10, 0], a1: [92, 92] }], seg: 1.5 },
  slam: { nome: 'Arremesso de bola no chão (slam)', como: ['Bola acima da cabeça, braços estendidos.', 'Arremesse a bola contra o chão com força, levando o quadril para trás.', 'Pegue a bola, volte e repita.'], cuidado: 'Use bola própria para slam (que não quica forte).',
    eq: [{ t: 'bola', d: [2, -2] }], poses: [{ anc: ['F1', 62, 92], t: 182, l1: [0, 0], a1: [186, 186] }, { anc: ['F1', 62, 92], t: 125, l1: [60, -15], a1: [15, 15] }], seg: 1.6 },
  /* parte principal: puxada */
  remada: { nome: 'Remada curvada', base: 'Remada curvada', como: ['Tronco inclinado à frente, joelhos levemente dobrados, coluna neutra.', 'Puxe a barra (ou halteres) em direção ao abdômen, levando os cotovelos para trás.', 'Desça controlando.'], cuidado: 'O tronco não sobe para ajudar. Escápulas para trás e para baixo.',
    eq: [{ t: 'anilha', d: [0, 2] }], poses: [{ anc: ['F1', 60, 92], t: 118, l1: [28, -10], a1: [0, 0] }, { anc: ['F1', 60, 92], t: 118, l1: [28, -10], a1: [-62, 0] }], seg: 2.6 },
  remadauni: { nome: 'Remada unilateral', base: 'Remada curvada', como: ['Uma mão apoiada num banco (ou cama), tronco inclinado.', 'Com a outra mão, puxe o halter (ou mochila) em direção ao quadril.', 'Desça controlando. Faça todas de um lado e troque.'], cuidado: 'Coluna neutra; o tronco não gira.',
    cena: [{ t: 'banco', x: 76, y: 72, w: 26 }], eq: [{ t: 'halter' }], poses: [{ anc: ['F1', 48, 92], t: 100, l1: [15, -5], a2: { alvo: [88, 71] }, a1: [0, 0] }, { anc: ['F1', 48, 92], t: 100, l1: [15, -5], a2: { alvo: [88, 71] }, a1: [-70, 0] }], seg: 2.6 },
  puxada: { nome: 'Puxada na polia alta', como: ['Sentado, coxas presas no apoio, mãos na barra um pouco mais abertas que os ombros.', 'Puxe a barra até a altura do queixo levando os cotovelos para baixo.', 'Volte controlando até estender os braços.'], cuidado: 'Sem jogar o tronco para trás.',
    cena: [{ t: 'banco', x: 38, y: 74, w: 26 }], cabo: [60, 6], eq: [{ t: 'bastao' }], poses: [{ p: [50, 71], t: 182, l1: [90, 0], a1: [172, 176] }, { p: [50, 71], t: 192, l1: [90, 0], a1: [8, 172] }], seg: 2.6 },
  barrafixa: { nome: 'Barra fixa', como: ['Pendure-se com as mãos um pouco mais abertas que os ombros.', 'Puxe o corpo até o queixo passar a barra, cotovelos para baixo.', 'Desça controlando até estender os braços.'], cuidado: 'Sem conseguir? Faça só a descida lenta (5 s) ou use elástico.',
    cena: [{ t: 'barra', x1: 40, x2: 96, y: 6 }], poses: [{ p: [66, 60], t: 180, l1: [20, -70], pe1: 30, a1: { alvo: [66, 6] } }, { p: [66, 42], t: 176, l1: [20, -70], pe1: 30, a1: { alvo: [66, 6] } }], seg: 2.8 },
  remadaaustraliana: { nome: 'Remada australiana', base: 'Remada curvada', como: ['Embaixo de uma barra baixa, mãos na barra e calcanhares no chão.', 'Corpo em linha reta, puxe o peito até a barra.', 'Desça controlando. Quanto mais em pé, mais fácil.'], cuidado: 'Quadril alinhado com o tronco, sem cair.',
    cena: [{ t: 'barra', x1: 66, x2: 104, y: 50 }], poses: [{ p: [61, 82], t: 102, l1: [-78, -78], pe1: 150, a1: { alvo: [84, 50] } }, { p: [57, 71], t: 119, l1: [-61, -61], pe1: 150, a1: { alvo: [84, 50] } }] },
  /* condicionamento */
  burpee: { nome: 'Burpee', como: ['Agache e apoie as mãos no chão.', 'Leve os pés para trás até a prancha (iniciante: um pé de cada vez).', 'Volte os pés para perto das mãos, suba e faça um pequeno salto (opcional).'], cuidado: 'Iniciante: sem salto e sem flexão.',
    poses: [{ p: [56, 70], t: 145, l1: { alvo: [60, 88] }, a1: { alvo: [76, 91] } }, { p: [52, 74], t: 113, l1: { alvo: [17, 89] }, pe1: 30, a1: { alvo: [76, 91] } }], seg: 1.6 },
  escalador: { nome: 'Escalador (mountain climber)', como: ['Prancha alta, mãos abaixo dos ombros.', 'Traga um joelho em direção ao peito e volte, alternando.', 'Ritmo constante, quadril baixo.'], cuidado: 'Iniciante: devagar, mãos num banco.',
    poses: [{ p: [55, 74], t: 113, l1: [-67, -67], l2: [-67, -67], pe1: 30, a1: { alvo: [79, 91] } }, { p: [55, 74], t: 113, l1: [55, -95], l2: [-67, -67], pe1: 30, a1: { alvo: [79, 91] } }], seg: 1 },
  corrida: { nome: 'Corrida / tiros', como: ['Tronco levemente inclinado à frente, passada curta e rápida.', 'Braços acompanham, cotovelos perto de 90 graus.', 'Nos tiros: forte, mas com controle, e recuperação caminhando ou trotando.'], cuidado: 'Tênis adequado e piso regular.',
    poses: [{ p: [60, 54], t: 172, l1: [55, -30], l2: [-30, -95], a1: [-35, 60], a2: [35, 150] }, { p: [60, 54], t: 172, l1: [-30, -95], l2: [55, -30], a1: [35, 150], a2: [-35, 60] }], seg: .8 },
  remoergo: { nome: 'Remo ergômetro', como: ['Pés presos, comece com joelhos dobrados e braços estendidos.', 'Empurre com as pernas, depois incline o tronco levemente para trás e puxe com os braços.', 'Volte na ordem inversa: braços, tronco, pernas.'], cuidado: 'Pernas primeiro; a coluna fica neutra.',
    cena: [{ t: 'barra', x1: 22, x2: 96, y: 89, postes: false }], cabo: [98, 74], poses: [{ p: [62, 84], t: 152, l1: { alvo: [88, 82] }, pe1: 150, a1: [95, 95] }, { p: [50, 84], t: 198, l1: { alvo: [88, 82] }, pe1: 150, a1: [-30, 100] }], seg: 2.4 },
  bike: { nome: 'Bicicleta ergométrica', como: ['Ajuste o banco: joelho quase estendido no ponto mais baixo do pedal.', 'Pedale com o tronco estável e as mãos leves no guidão.', 'Controle a intensidade pela carga e pela cadência.'], cuidado: 'Banco baixo demais sobrecarrega o joelho.',
    cena: [{ t: 'banco', x: 40, y: 58, w: 14 }], poses: [{ p: [48, 56], t: 148, l1: { alvo: [68, 78] }, l2: { alvo: [58, 90] }, a1: { alvo: [80, 52] } }, { p: [48, 56], t: 148, l1: { alvo: [58, 90] }, l2: { alvo: [68, 78] }, a1: { alvo: [80, 52] } }], seg: 1 },
  /* volta à calma */
  alongposterior: { nome: 'Alongamento de posterior de coxa', como: ['Um pé à frente com o calcanhar no chão e a ponta para cima.', 'Leve o quadril para trás inclinando o tronco, coluna longa.', 'Segure 30 segundos respirando e troque.'], cuidado: 'Sensação de alongamento, nunca de dor.',
    poses: [{ p: [50, 55], t: 150, l2: { alvo: [48, 90] }, l1: [25, 25], pe1: 160, a1: [40, 40] }, { p: [48, 56], t: 118, l2: { alvo: [48, 90] }, l1: [27, 27], pe1: 160, a1: [30, 30] }], seg: 4 },
  alongquadril: { nome: 'Alongamento de flexor do quadril', como: ['Ajoelhe com uma perna à frente (pé no chão) e o joelho de trás apoiado.', 'Contraia o glúteo da perna de trás e leve o quadril levemente à frente.', 'Braço do lado de trás para cima. Segure 30 segundos e troque.'], cuidado: 'Use uma toalha sob o joelho. Sem arquear a lombar.',
    poses: [{ p: [56, 68], t: 178, l1: { alvo: [76, 91] }, l2: [0, -90], pe2: -90, a1: [10, 10] }, { p: [59, 69], t: 186, l1: { alvo: [76, 91] }, l2: [-8, -90], pe2: -90, a1: [184, 184] }], seg: 4 },
  alongpeitoral: { nome: 'Alongamento de peitoral na parede', como: ['Apoie a palma e o antebraço numa parede, braço na altura do ombro.', 'Gire o corpo devagar para o lado oposto até sentir o peito alongar.', 'Segure 30 segundos e troque.'], cuidado: 'Sem dor no ombro; ajuste a altura do braço.',
    cena: [{ t: 'parede', x: 28 }], poses: [{ anc: ['F1', 60, 92], t: 180, l1: [0, 0], a1: [-92, -92] }, { anc: ['F1', 62, 92], t: 176, l1: [4, 0], a1: [-96, -96] }], seg: 4 },
  respiracao: { nome: 'Respiração diafragmática', como: ['Deitado, joelhos dobrados, mãos sobre a barriga.', 'Inspire pelo nariz enchendo a barriga, sem subir os ombros.', 'Solte o ar devagar pela boca, mais longo que a inspiração.'], cuidado: 'Ritmo lento e confortável.',
    poses: [{ anc: ['F1', 80, 92], t: -90, cv: 0, l1: [125, 35], a1: { alvo: [55, 84], dob: 1 } }, { anc: ['F1', 80, 92], t: -90, cv: 2.5, l1: [125, 35], a1: { alvo: [55, 82], dob: 1 } }], seg: 5 }
};

/* ---------- Exercícios de academia ---------- */
const BANCO_RETO = { t: 'banco', x: 24, y: 74, w: 46 };
const ASSENTO = [{ t: 'banco', x: 40, y: 69, w: 18 }, { t: 'linha', x1: 44, y1: 66, x2: 42, y2: 38 }];
const varia = (id, nome, extra) => ({ ...EX[id], nome, ...extra });
Object.assign(EX, {
  /* joelho */
  agachbarra: { nome: 'Agachamento com barra', base: 'Agachamento', como: ['Barra apoiada na parte alta das costas, mãos firmes, pés na largura dos ombros.', 'Inspire, trave o abdômen e desça levando o quadril para trás e para baixo.', 'Suba empurrando o chão, tronco e quadril subindo juntos.'], cuidado: 'Use as travas de segurança do suporte. Pare a série quando a coluna começar a arredondar.',
    eq: [{ t: 'anilha', j: 'N', d: [-3, 2] }], poses: [{ anc: ['F1', 64, 92], t: 176, l1: [0, 0], a1: [-15, 150] }, { anc: ['F1', 64, 92], t: 145, l1: [82, -28], a1: [-40, 125] }], seg: 3 },
  boxsquat: { nome: 'Agachamento até o banco', base: 'Agachamento', como: ['De costas para um banco firme, pés na largura dos ombros.', 'Leve o quadril para trás e desça até encostar de leve no banco, sem despencar.', 'Suba empurrando o chão. Quanto mais alto o banco, mais fácil.'], cuidado: 'Toque o banco com controle, sem sentar de vez.',
    cena: [{ t: 'caixa', x: 30, y: 77, w: 24 }], poses: [{ anc: ['F1', 66, 92], t: 178, l1: [2, 0], a1: [10, 10] }, { anc: ['F1', 66, 92], t: 148, l1: [86, -12], a1: [85, 85] }], seg: 3 },
  legpress: { nome: 'Leg press', base: 'Agachamento', como: ['Costas e quadril bem apoiados, pés no meio da plataforma, na largura dos ombros.', 'Solte a trava e desça até onde o quadril continuar encostado no banco.', 'Empurre com o pé inteiro, sem travar os joelhos no final.'], cuidado: 'Se o quadril descolar do banco, a descida passou do ponto. Desça menos.',
    cena: [{ t: 'linha', x1: 42, y1: 88, x2: 17, y2: 72 }, { t: 'linha', x1: 40, y1: 90, x2: 56, y2: 90 }, { t: 'linha', x1: 58, y1: 86, x2: 108, y2: 36, g: 2 }], eq: [{ t: 'placa', j: 'F1', d: [2, -2], ang: 45, l: 24 }],
    poses: [{ p: [46, 82], t: -122, hd: 12, l1: { alvo: [72, 56], dob: 1 }, pe1: 135, a1: { alvo: [48, 84], dob: 1 } }, { p: [46, 82], t: -122, hd: 12, l1: { alvo: [60, 67], dob: 1 }, pe1: 135, a1: { alvo: [48, 84], dob: 1 } }], seg: 3 },
  extensora: { nome: 'Cadeira extensora', como: ['Ajuste o encosto para o joelho ficar alinhado com o eixo da máquina.', 'Estenda os joelhos até quase esticar e segure 1 segundo.', 'Desça em 2 a 3 segundos.'], cuidado: 'Sem tranco no início. Se o joelho incomodar, reduza carga e amplitude.',
    cena: ASSENTO, eq: [{ t: 'bastao', j: 'F1', d: [3, -2] }], poses: [{ p: [52, 65], t: 184, l1: [90, 0], a1: { alvo: [52, 66] } }, { p: [52, 65], t: 184, l1: [90, 86], pe1: 170, a1: { alvo: [52, 66] } }] },
  afundohalter: varia('afundo', 'Afundo com halteres', { eq: [{ t: 'halter', d: [0, 2] }] }),
  passada: varia('afundo', 'Passada caminhando com halteres', { como: ['Halteres ao lado do corpo, dê um passo longo à frente.', 'Desça até o joelho de trás chegar perto do chão.', 'Empurre com a perna da frente e já emende o próximo passo.'], cuidado: 'Passo largo e tronco alto. Precisa de um corredor livre.', eq: [{ t: 'halter', d: [0, 2] }] }),
  bulgarohalter: varia('bulgaro', 'Agachamento búlgaro com halteres', { eq: [{ t: 'halter', d: [0, 2] }] }),
  stepuphalter: varia('stepup', 'Subida no banco com halteres', { eq: [{ t: 'halter', d: [0, 2] }] }),
  hack: { nome: 'Agachamento no hack', base: 'Agachamento', como: ['Costas e quadril no encosto, pés à frente na plataforma.', 'Desça até onde o quadril continuar encostado.', 'Suba empurrando com o pé inteiro, sem travar os joelhos.'], cuidado: 'Joelhos na direção dos pés do início ao fim.',
    cena: [{ t: 'linha', x1: 28, y1: 22, x2: 62, y2: 90, g: 3 }, { t: 'linha', x1: 66, y1: 94, x2: 90, y2: 94, g: 3 }], poses: [{ p: [52, 58], t: 206, l1: { alvo: [76, 86], dob: 1 }, a1: [20, 150] }, { p: [60, 74], t: 206, l1: { alvo: [76, 86], dob: 1 }, a1: [20, 150] }], seg: 3 },
  panturrilha: { nome: 'Panturrilha em pé', como: ['Ponta dos pés num step, calcanhares livres.', 'Suba o máximo que conseguir e segure 1 segundo.', 'Desça até alongar, em 2 a 3 segundos.'], cuidado: 'Apoie uma mão para equilibrar. Sem pressa.',
    cena: [{ t: 'caixa', x: 60, y: 86, w: 18 }], poses: [{ p: [58, 50], t: 180, l1: [0, 0], pe1: 70, a1: [0, 0] }, { p: [58, 44], t: 180, l1: [0, 0], pe1: 30, a1: [0, 0] }], seg: 2.2 },
  /* quadril: terra */
  terrahalter: varia('terra', 'Levantamento terra com halteres', { como: ['Halteres à frente das coxas, pés na largura do quadril.', ...EX.terra.como.slice(1)], eq: [{ t: 'halter', d: [0, 2] }] }),
  terraalto: varia('terra', 'Terra com kettlebell elevado', { como: ['Kettlebell ou halter sobre um step ou caixa, entre os pés.', 'Quadril para trás, coluna neutra, segure a carga com os braços esticados.', 'Suba empurrando o chão e volte a carga ao step com controle.'], cuidado: 'Carga leve e amplitude curta, sempre sem dor. Quanto mais alto o step, mais fácil.',
    cena: [{ t: 'caixa', x: 58, y: 84, w: 18 }], eq: [{ t: 'kb', d: [0, 4] }], poses: [{ anc: ['F1', 60, 92], t: 180, l1: [0, 0], a1: [4, 4] }, { anc: ['F1', 60, 92], t: 138, l1: [52, -18], a1: [2, 2] }] }),
  terraromeno: varia('terra', 'Terra romeno com barra', { como: ['Comece em pé com a barra junto às coxas, joelhos levemente dobrados.', 'Leve o quadril para trás deslizando a barra rente às pernas, até sentir o posterior da coxa.', 'Volte estendendo o quadril e contraindo o glúteo.'], cuidado: 'O joelho quase não muda de ângulo. Desça só até onde a coluna fica neutra.',
    poses: [{ anc: ['F1', 62, 92], t: 180, l1: [4, -2], a1: [2, 2] }, { anc: ['F1', 62, 92], t: 108, l1: [26, -10], a1: [-6, -6] }] }),
  terraromenohalter: varia('terra', 'Terra romeno com halteres', { como: ['Em pé, halteres à frente das coxas, joelhos levemente dobrados.', 'Leve o quadril para trás com os halteres rentes às pernas, até sentir o posterior da coxa.', 'Volte estendendo o quadril e contraindo o glúteo.'], cuidado: 'Desça só até onde a coluna fica neutra.', eq: [{ t: 'halter', d: [0, 2] }],
    poses: [{ anc: ['F1', 62, 92], t: 180, l1: [4, -2], a1: [2, 2] }, { anc: ['F1', 62, 92], t: 108, l1: [26, -10], a1: [-6, -6] }] }),
  terraunihalter: varia('terrauni', 'Terra unilateral com halter', { eq: [{ t: 'halter', d: [0, 2] }] }),
  pullthrough: { nome: 'Extensão de quadril na polia (pull through)', base: 'Levantamento terra', como: ['De costas para a polia baixa, corda entre as pernas, dê um passo à frente.', 'Leve o quadril para trás deixando a corda passar entre as pernas.', 'Estenda o quadril contraindo o glúteo, braços só acompanham.'], cuidado: 'Quem puxa é o quadril. Coluna neutra.',
    cena: [{ t: 'polia', x: 12 }], cabo: [16, 86], eq: [{ t: 'bastao' }], poses: [{ anc: ['F1', 66, 92], t: 178, l1: [4, 0], a1: [-2, 12] }, { anc: ['F1', 66, 92], t: 122, l1: [34, -10], a1: [-34, -34] }] },
  mesaflexora: { nome: 'Mesa flexora', como: ['De bruços, joelhos alinhados com o eixo da máquina, rolo acima do calcanhar.', 'Dobre os joelhos trazendo o rolo em direção ao glúteo.', 'Desça em 2 a 3 segundos.'], cuidado: 'Quadril encostado no banco o tempo todo.',
    cena: [{ t: 'banco', x: 40, y: 71, w: 46 }], eq: [{ t: 'bastao', j: 'F1', d: [0, -4] }], poses: [{ p: [56, 66], t: 90, l1: [-90, -88], pe1: -10, a1: [20, 40] }, { p: [56, 66], t: 90, l1: [-90, -190], pe1: -240, a1: [20, 40] }] },
  flexora: { nome: 'Cadeira flexora', como: ['Joelhos alinhados com o eixo da máquina, apoio firme sobre as coxas.', 'Dobre os joelhos levando os calcanhares para baixo e para trás.', 'Volte em 2 a 3 segundos.'], cuidado: 'Lombar apoiada no encosto.',
    cena: ASSENTO, eq: [{ t: 'bastao', j: 'F1', d: [-2, 3] }], poses: [{ p: [52, 65], t: 184, l1: [90, 80], pe1: 165, a1: { alvo: [54, 64] } }, { p: [52, 65], t: 184, l1: [90, -20], pe1: 70, a1: { alvo: [54, 64] } }] },
  /* quadril: hip thrust e glúteo */
  hipthrusthalter: varia('hipthrust', 'Hip thrust com halter', { eq: [{ t: 'halter', j: 'P', d: [0, -7] }] }),
  hipthrustmaq: varia('hipthrust', 'Hip thrust na máquina', { como: ['Costas no apoio, almofada ou cinto sobre o quadril, pés firmes na plataforma.', 'Suba o quadril até alinhar com joelhos e ombros.', 'Segure 1 segundo em cima e desça controlando.'], cuidado: 'Suba com o glúteo, sem arquear a lombar.' }),
  coice: { nome: 'Extensão de quadril na polia (coice)', como: ['Tornozeleira na polia baixa, mãos apoiadas na coluna da máquina.', 'Leve a perna para trás contraindo o glúteo.', 'Volte devagar, sem balançar. Faça todas e troque.'], cuidado: 'O tronco fica parado; se a lombar arquear, reduza a amplitude.',
    cena: [{ t: 'polia', x: 100 }], cabo: [100, 88], caboJ: 'F1', poses: [{ anc: ['F2', 66, 92], t: 164, l2: [0, 0], l1: [12, 6], a1: { alvo: [99, 48] } }, { anc: ['F2', 66, 92], t: 160, l2: [0, 0], l1: [-36, -44], a1: { alvo: [99, 48] } }] },
  abducao: { nome: 'Abdução de quadril na polia', como: ['De lado para a polia baixa, tornozeleira na perna de fora.', 'Afaste a perna para o lado sem inclinar o tronco.', 'Volte devagar. Faça todas e troque.'], cuidado: 'Amplitude curta e controlada, quadril nivelado.', frente: true,
    cena: [{ t: 'polia', x: 14 }], cabo: [18, 88], caboJ: 'F1', poses: [{ anc: ['F2', 58, 92], t: 180, l1: [6, 6], l2: [-3, -3], pe1: 60, pe2: -60, a1: [35, -50], a2: { alvo: [18, 50] } }, { anc: ['F2', 58, 92], t: 182, l1: [38, 38], l2: [-3, -3], pe1: 80, pe2: -60, a1: [35, -50], a2: { alvo: [18, 50] } }] },
  abducaosolo: { nome: 'Abdução de quadril deitado de lado', como: ['Deitado de lado, corpo em linha, perna de baixo levemente dobrada.', 'Suba a perna de cima com o pé apontando para a frente.', 'Desça devagar. Faça todas e troque.'], cuidado: 'O quadril não rola para trás. A perna sobe menos do que parece.',
    poses: [{ p: [64, 87], t: -90, hd: 12, l1: [92, 92], l2: [88, 86], pe1: 150, pe2: 150, a1: [80, 90], a2: [-90, -90] }, { p: [64, 87], t: -90, hd: 12, l1: [124, 124], l2: [88, 86], pe1: 180, pe2: 150, a1: [80, 90], a2: [-90, -90] }] },
  /* empurrada */
  supinobarra: varia('supino', 'Supino com barra', { como: ['Deitado, olhos na linha da barra, pés firmes, escápulas juntas.', 'Desça a barra até a linha do peito, cotovelos a uns 45 graus do tronco.', 'Empurre de volta até estender os braços.'], cuidado: 'Peça ajuda para tirar e devolver a barra quando a carga for alta.', eq: [{ t: 'anilha' }] }),
  supinoinclinado: { nome: 'Supino inclinado com halteres', base: 'Supino', como: ['Banco inclinado entre 30 e 45 graus, costas apoiadas.', 'Desça os halteres ao lado da parte alta do peito.', 'Empurre para cima até estender os braços.'], cuidado: 'Ombros longe das orelhas, lombar sem exagerar o arco.',
    cena: [{ t: 'linha', x1: 53, y1: 78, x2: 26, y2: 54 }, { t: 'linha', x1: 53, y1: 78, x2: 66, y2: 78 }, { t: 'linha', x1: 56, y1: 78, x2: 56, y2: 93, g: 2 }, { t: 'linha', x1: 36, y1: 64, x2: 36, y2: 93, g: 2 }], eq: [{ t: 'halter' }], poses: [{ p: [58, 74], t: -130, l1: { alvo: [80, 91] }, a1: [172, 176] }, { p: [58, 74], t: -130, l1: { alvo: [80, 91] }, a1: [48, 172] }] },
  supinomaq: { nome: 'Supino na máquina', base: 'Supino', como: ['Ajuste o assento para as manoplas ficarem na altura do peito.', 'Empurre à frente até quase estender os braços.', 'Volte em 2 a 3 segundos.'], cuidado: 'Costas apoiadas e ombros longe das orelhas.',
    cena: ASSENTO, eq: [{ t: 'bastao' }], poses: [{ p: [50, 65], t: 182, l1: [90, 0], a1: [-32, 82] }, { p: [50, 65], t: 182, l1: [90, 0], a1: [80, 84] }] },
  supinochao: { nome: 'Supino no chão com halteres', base: 'Supino', como: ['Deitado no chão, joelhos dobrados, halteres acima do peito.', 'Desça até os braços encostarem de leve no chão.', 'Pausa curta e empurre de volta.'], cuidado: 'O chão limita a descida e alivia o ombro. Pegada neutra se for mais confortável.',
    eq: [{ t: 'halter' }], poses: [{ p: [58, 87], t: -90, l1: { alvo: [80, 91] }, a1: [180, 180] }, { p: [58, 87], t: -90, l1: { alvo: [80, 91] }, a1: [88, 180] }] },
  desenvsentado: { nome: 'Desenvolvimento sentado com halteres', como: ['Sentado com as costas apoiadas, halteres na altura dos ombros.', 'Empurre para cima até quase estender os braços.', 'Desça controlando.'], cuidado: 'Sem arquear a lombar no final do movimento.',
    cena: ASSENTO, eq: [{ t: 'halter' }], poses: [{ p: [52, 65], t: 182, l1: [90, 0], a1: [25, 178] }, { p: [52, 65], t: 182, l1: [90, 0], a1: [176, 178] }] },
  desenvmaq: { nome: 'Desenvolvimento na máquina', como: ['Ajuste o assento para as manoplas ficarem na altura dos ombros.', 'Empurre para cima sem travar os cotovelos.', 'Desça em 2 a 3 segundos.'], cuidado: 'Costas no encosto do início ao fim.',
    cena: ASSENTO, eq: [{ t: 'bastao' }], poses: [{ p: [52, 65], t: 182, l1: [90, 0], a1: [25, 178] }, { p: [52, 65], t: 182, l1: [90, 0], a1: [172, 176] }] },
  lateral: { nome: 'Elevação lateral', como: ['Em pé, halteres ao lado do corpo, cotovelos levemente dobrados.', 'Suba os braços para os lados até a altura dos ombros.', 'Desça em 2 a 3 segundos.'], cuidado: 'Carga leve. Se o ombro subir em direção à orelha, reduza.', frente: true,
    eq: [{ t: 'halter' }, { t: 'halter', j: 'W2' }], poses: [{ anc: ['F1', 65, 92], t: 180, l1: [8, 4], l2: [-8, -4], pe1: 60, pe2: -60, a1: [14, 8], a2: [-14, -8] }, { anc: ['F1', 65, 92], t: 180, l1: [8, 4], l2: [-8, -4], pe1: 60, pe2: -60, a1: [92, 86], a2: [-92, -86] }] },
  tricepspolia: { nome: 'Tríceps na polia', como: ['De frente para a polia alta, cotovelos junto ao corpo.', 'Empurre a barra ou corda para baixo até estender os braços.', 'Volte até os cotovelos chegarem perto de 90 graus.'], cuidado: 'Os cotovelos não saem do lugar.',
    cena: [{ t: 'polia', x: 88 }], cabo: [84, 8], eq: [{ t: 'bastao' }], poses: [{ anc: ['F1', 58, 92], t: 174, l1: [4, 0], a1: [4, 128] }, { anc: ['F1', 58, 92], t: 174, l1: [4, 0], a1: [4, 16] }], seg: 2.2 },
  tricepsfrances: { nome: 'Tríceps francês com halter', como: ['Sentado ou em pé, halter acima da cabeça com as duas mãos.', 'Dobre os cotovelos levando o halter para trás da cabeça.', 'Estenda de volta.'], cuidado: 'Cotovelos apontando para a frente. Ombro sem dor.',
    cena: ASSENTO, eq: [{ t: 'halter' }], poses: [{ p: [52, 65], t: 182, l1: [90, 0], a1: [178, 180] }, { p: [52, 65], t: 182, l1: [90, 0], a1: [172, 320] }] },
  tricepshalter: { nome: 'Tríceps deitado com halteres', como: ['Deitado, braços apontando para o teto.', 'Dobre só os cotovelos levando os halteres ao lado da cabeça.', 'Estenda de volta.'], cuidado: 'O braço fica parado; quem se move é o antebraço.',
    cena: [BANCO_RETO], eq: [{ t: 'halter' }], poses: [{ p: [58, 70], t: -90, l1: { alvo: [80, 91] }, a1: [180, 180] }, { p: [58, 70], t: -90, l1: { alvo: [80, 91] }, a1: [184, 285] }] },
  crucifixo: { nome: 'Crucifixo com halteres', como: ['Deitado no banco, halteres acima do peito, cotovelos levemente dobrados.', 'Abra os braços em arco até sentir o peito alongar.', 'Feche no mesmo arco, sem bater os halteres.'], cuidado: 'Carga moderada. Não desça além da linha do ombro.', frente: true,
    eq: [{ t: 'halter' }, { t: 'halter', j: 'W2' }], cena: [{ t: 'linha', x1: 48, y1: 78, x2: 72, y2: 78 }, { t: 'linha', x1: 60, y1: 78, x2: 60, y2: 93, g: 2 }], poses: [{ p: [60, 74], t: 180, cv: 0, l1: [35, 0], l2: [-35, 0], pe1: 60, pe2: -60, a1: [160, 190], a2: [-160, -190] }, { p: [60, 74], t: 180, cv: 0, l1: [35, 0], l2: [-35, 0], pe1: 60, pe2: -60, a1: [95, 115], a2: [-95, -115] }], seg: 3 },
  crossover: { nome: 'Crucifixo na polia', como: ['Entre as polias, um passo à frente, tronco levemente inclinado.', 'Leve as mãos uma em direção à outra, em arco, na altura do peito.', 'Volte devagar até sentir o peito alongar.'], cuidado: 'Cotovelos levemente dobrados o tempo todo.', frente: true,
    cena: [{ t: 'polia', x: 6 }, { t: 'polia', x: 110 }], cabo: [110, 12], eq: [{ t: 'bastao' }, { t: 'bastao', j: 'W2' }], poses: [{ anc: ['F1', 64, 92], t: 180, l1: [8, 4], l2: [-8, -4], pe1: 60, pe2: -60, a1: [98, 112], a2: [-98, -112] }, { anc: ['F1', 64, 92], t: 180, l1: [8, 4], l2: [-8, -4], pe1: 60, pe2: -60, a1: [42, -38], a2: [-42, 38] }], seg: 2.8 },
  peckdeck: { nome: 'Voador (peck deck)', como: ['Costas no encosto, braços na altura do peito.', 'Feche os braços à frente contraindo o peito e segure 1 segundo.', 'Abra em 2 a 3 segundos.'], cuidado: 'Ajuste a abertura para não forçar o ombro.', frente: true,
    cena: [{ t: 'banco', x: 48, y: 72, w: 24 }], eq: [{ t: 'bastao' }, { t: 'bastao', j: 'W2' }], poses: [{ p: [60, 68], t: 180, l1: [35, 0], l2: [-35, 0], pe1: 60, pe2: -60, a1: [92, 160], a2: [-92, -160] }, { p: [60, 68], t: 180, l1: [35, 0], l2: [-35, 0], pe1: 60, pe2: -60, a1: [60, 220], a2: [-60, -220] }], seg: 2.8 },
  frontal: { nome: 'Elevação frontal com halteres', como: ['Em pé, halteres à frente das coxas.', 'Suba os braços à frente até a altura dos ombros.', 'Desça em 2 a 3 segundos.'], cuidado: 'Carga leve, sem balançar o tronco.',
    eq: [{ t: 'halter' }], poses: [{ anc: ['F1', 58, 92], t: 180, l1: [0, 0], a1: [6, 8] }, { anc: ['F1', 58, 92], t: 180, l1: [0, 0], a1: [90, 88] }], seg: 2.6 },
  /* puxada */
  remadahalter: varia('remada', 'Remada curvada com halteres', { eq: [{ t: 'halter' }] }),
  remadabaixa: { nome: 'Remada sentada na polia baixa', base: 'Remada curvada', como: ['Sentado, pés apoiados, joelhos levemente dobrados, tronco alto.', 'Puxe o pegador até o abdômen levando os cotovelos para trás.', 'Volte devagar até estender os braços.'], cuidado: 'O tronco não balança para ajudar.',
    cena: [{ t: 'banco', x: 30, y: 80, w: 26 }, { t: 'polia', x: 104 }], cabo: [104, 62], eq: [{ t: 'bastao' }], poses: [{ p: [44, 76], t: 172, l1: { alvo: [78, 82] }, pe1: 165, a1: [76, 76] }, { p: [44, 76], t: 182, l1: { alvo: [78, 82] }, pe1: 165, a1: [-34, 82] }], seg: 2.6 },
  remadamaq: { nome: 'Remada na máquina com apoio no peito', base: 'Remada curvada', como: ['Peito no apoio, pés firmes, segure as manoplas com os braços estendidos.', 'Puxe levando os cotovelos para trás e juntando as escápulas.', 'Volte em 2 a 3 segundos.'], cuidado: 'O peito fica no apoio: é isso que protege a lombar.',
    cena: [{ t: 'banco', x: 38, y: 69, w: 18 }, { t: 'linha', x1: 59, y1: 62, x2: 59, y2: 44 }, { t: 'linha', x1: 59, y1: 62, x2: 66, y2: 93, g: 2 }], eq: [{ t: 'bastao' }], poses: [{ p: [48, 65], t: 174, l1: [80, 0], a1: [76, 80] }, { p: [48, 65], t: 174, l1: [80, 0], a1: [-36, 82] }], seg: 2.6 },
  remadaapoiada: { nome: 'Remada com halteres e peito no banco inclinado', base: 'Remada curvada', como: ['Banco a uns 45 graus, peito apoiado, braços soltos com os halteres.', 'Puxe levando os cotovelos em direção ao quadril.', 'Desça devagar até estender os braços.'], cuidado: 'Peito colado no banco, pescoço longo.',
    cena: [{ t: 'linha', x1: 50, y1: 76, x2: 74, y2: 52 }, { t: 'linha', x1: 62, y1: 66, x2: 62, y2: 93, g: 2 }], eq: [{ t: 'halter' }], poses: [{ p: [46, 68], t: 132, l1: { alvo: [28, 90], dob: 1 }, pe1: 40, a1: [2, 2] }, { p: [46, 68], t: 132, l1: { alvo: [28, 90], dob: 1 }, pe1: 40, a1: [-64, 6] }], seg: 2.6 },
  puxadaneutra: varia('puxada', 'Puxada na polia com pegada neutra', { como: ['Sentado, coxas presas, use o triângulo ou pegador neutro.', 'Puxe até a altura do queixo levando os cotovelos para baixo.', 'Volte controlando até estender os braços.'] }),
  graviton: varia('barrafixa', 'Barra fixa assistida (máquina ou elástico)', { como: ['Ajuste a ajuda da máquina ou prenda o elástico na barra e apoie o joelho.', 'Puxe o corpo até o queixo passar a barra.', 'Desça em 3 segundos.'], cuidado: 'Quanto mais ajuda, mais fácil. Reduza a ajuda aos poucos.' }),
  pulldown: { nome: 'Pulldown com braços estendidos', como: ['De frente para a polia alta, tronco levemente inclinado.', 'Com os braços quase estendidos, leve a barra até as coxas.', 'Volte devagar até a altura da cabeça.'], cuidado: 'Os cotovelos quase não dobram.',
    cena: [{ t: 'polia', x: 104 }], cabo: [104, 8], eq: [{ t: 'bastao' }], poses: [{ anc: ['F1', 60, 92], t: 158, l1: [12, -4], a1: [118, 122] }, { anc: ['F1', 60, 92], t: 164, l1: [10, -4], a1: [14, 18] }], seg: 2.6 },
  pullover: { nome: 'Pullover com halter', como: ['Deitado no banco, halter acima do peito, braços quase estendidos.', 'Leve o halter para trás da cabeça até onde o ombro permitir.', 'Volte à posição inicial.'], cuidado: 'Lombar no banco. Amplitude sem dor no ombro.',
    cena: [BANCO_RETO], eq: [{ t: 'halter' }], poses: [{ p: [58, 70], t: -90, l1: { alvo: [80, 91] }, a1: [-180, -180] }, { p: [58, 70], t: -90, l1: { alvo: [80, 91] }, a1: [-108, -106] }], seg: 3 },
  facepull: { nome: 'Face pull', como: ['Polia na altura do rosto, segure a corda com as duas mãos.', 'Puxe em direção ao rosto abrindo os cotovelos.', 'Segure 1 segundo e volte devagar.'], cuidado: 'Carga leve; termine com as mãos ao lado das orelhas.',
    cena: [{ t: 'polia', x: 104 }], cabo: [104, 24], eq: [{ t: 'bastao' }], poses: [{ anc: ['F1', 58, 92], t: 180, l1: [4, 0], a1: [94, 94] }, { anc: ['F1', 58, 92], t: 184, l1: [4, 0], a1: [70, 215] }], seg: 2.4 },
  crucifixoinv: { nome: 'Crucifixo invertido com halteres', como: ['Tronco inclinado, coluna neutra, halteres abaixo do peito.', 'Abra os braços para os lados até a linha dos ombros.', 'Desça devagar.'], cuidado: 'Carga leve, pescoço longo.',
    eq: [{ t: 'halter' }], poses: [{ anc: ['F1', 60, 92], t: 115, l1: [28, -10], a1: [4, 8] }, { anc: ['F1', 60, 92], t: 115, l1: [28, -10], a1: [-72, -58] }], seg: 2.6 },
  rosca: { nome: 'Rosca direta com halteres', como: ['Em pé, halteres ao lado do corpo, palmas para a frente.', 'Dobre os cotovelos levando os halteres até perto dos ombros.', 'Desça em 2 a 3 segundos.'], cuidado: 'Sem balançar o tronco.',
    eq: [{ t: 'halter' }], poses: [{ anc: ['F1', 60, 92], t: 180, l1: [0, 0], a1: [2, 8] }, { anc: ['F1', 60, 92], t: 180, l1: [0, 0], a1: [6, 145] }], seg: 2.4 },
  roscapolia: { nome: 'Rosca na polia baixa', como: ['De frente para a polia baixa, cotovelos junto ao corpo.', 'Dobre os cotovelos trazendo a barra até perto dos ombros.', 'Desça devagar.'], cuidado: 'Cotovelos parados.',
    cena: [{ t: 'polia', x: 98 }], cabo: [98, 88], eq: [{ t: 'bastao' }], poses: [{ anc: ['F1', 58, 92], t: 180, l1: [0, 0], a1: [4, 16] }, { anc: ['F1', 58, 92], t: 180, l1: [0, 0], a1: [6, 142] }], seg: 2.4 },
  martelo: varia('remada', 'Rosca martelo', { base: '', como: ['Em pé, halteres ao lado do corpo, palmas voltadas uma para a outra.', 'Dobre os cotovelos sem girar os punhos.', 'Desça em 2 a 3 segundos.'], cuidado: 'Sem balançar o tronco.', eq: [{ t: 'halter' }],
    poses: [{ anc: ['F1', 60, 92], t: 180, l1: [0, 0], a1: [2, 8] }, { anc: ['F1', 60, 92], t: 180, l1: [0, 0], a1: [6, 145] }], seg: 2.4 }),
  /* centro do corpo */
  pranchalateral: { nome: 'Prancha lateral', como: ['Deitado de lado, cotovelo abaixo do ombro.', 'Suba o quadril até o corpo ficar em linha reta.', 'Respire e segure. Troque de lado.'], cuidado: 'Mais fácil: joelho de baixo apoiado no chão.', frente: true,
    poses: [{ anc: ['E1', 74, 90], t: 110, l1: [-74, -74], pe1: 20, a1: [0, 60], a2: [180, 180] }] },
  pallof: { nome: 'Pallof press', como: ['De lado para a polia, pegador junto ao peito, joelhos levemente dobrados.', 'Estenda os braços à frente sem deixar o corpo girar.', 'Segure 2 segundos e volte. Troque de lado.'], cuidado: 'O cabo tenta girar você; o trabalho é não deixar.',
    eq: [{ t: 'bastao' }], poses: [{ anc: ['F1', 60, 92], t: 178, l1: [10, -6], a1: [25, 130] }, { anc: ['F1', 60, 92], t: 178, l1: [10, -6], a1: [86, 90] }], seg: 3.4 },
  fazendeiro: { nome: 'Caminhada do fazendeiro', como: ['Um peso em cada mão, ombros para trás e para baixo.', 'Caminhe com passos curtos e tronco alto.', 'Respire normalmente durante o percurso.'], cuidado: 'Pegue e devolva a carga dobrando quadril e joelhos.',
    eq: [{ t: 'kb', d: [0, 4] }], poses: [{ p: [60, 55], t: 180, l1: [22, 4], l2: [-14, -30], a1: [0, 0] }, { p: [60, 55], t: 180, l1: [-14, -30], l2: [22, 4], a1: [0, 0] }], seg: 1.4 },
  /* potência */
  saltocaixa: { nome: 'Salto na caixa', como: ['De frente para a caixa, pés na largura do quadril.', 'Balance os braços e salte com os dois pés, aterrissando macio e com o pé inteiro.', 'Desça andando, um pé de cada vez.'], cuidado: 'Comece com caixa baixa. Descer pulando não faz parte do exercício.',
    cena: [{ t: 'caixa', x: 74, y: 74, w: 30 }], poses: [{ anc: ['F1', 50, 92], t: 145, l1: [62, -22], a1: [-40, -30] }, { anc: ['F1', 86, 72], t: 160, l1: [50, -20], a1: [80, 90] }], seg: 2 },
  /* condicionamento */
  esteira: { nome: 'Caminhada inclinada na esteira', como: ['Inclinação entre 4% e 10% e velocidade em que você caminha firme.', 'Tronco alto, passos completos.', 'Evite se segurar na barra.'], cuidado: 'Prenda o clipe de segurança. Diminua antes de descer.',
    cena: [{ t: 'linha', x1: 28, y1: 97, x2: 92, y2: 91, g: 3 }], poses: [{ p: [60, 54], t: 172, l1: [28, 6], l2: [-18, -34], a1: [-28, 20], a2: [28, 70] }, { p: [60, 54], t: 172, l1: [-18, -34], l2: [28, 6], a1: [28, 70], a2: [-28, 20] }], seg: 1.2 },
  eliptico: { nome: 'Elíptico', como: ['Pés inteiros nos pedais, tronco alto.', 'Empurre e puxe as hastes junto com as pernas.', 'Controle a intensidade pela carga e pela cadência.'], cuidado: 'Sem impacto: boa opção para joelho e tornozelo sensíveis.',
    cena: [{ t: 'linha', x1: 84, y1: 93, x2: 80, y2: 36, g: 2 }], poses: [{ p: [58, 53], t: 174, l1: { alvo: [72, 86] }, l2: { alvo: [46, 88] }, a1: { alvo: [66, 40] }, a2: { alvo: [80, 40] } }, { p: [58, 53], t: 174, l1: { alvo: [46, 88] }, l2: { alvo: [72, 86] }, a1: { alvo: [80, 40] }, a2: { alvo: [66, 40] } }], seg: 1.4 },
  escada: varia('stepup', 'Escada (simulador)', { base: '', como: ['Pé inteiro em cada degrau, tronco alto.', 'Suba em ritmo constante, sem se pendurar nas barras.', 'Controle a intensidade pela velocidade.'], cuidado: 'Diminua a velocidade antes de descer.', seg: 1.6 }),
  corda: { nome: 'Pular corda', como: ['Saltos baixos, na ponta dos pés.', 'Quem gira a corda é o punho, cotovelos perto do corpo.', 'Ritmo constante.'], cuidado: 'Piso firme e tênis com amortecimento.',
    eq: [{ t: 'bastao' }], poses: [{ anc: ['F1', 60, 92], t: 180, l1: [8, -8], pe1: 80, a1: [-10, 60] }, { anc: ['F1', 60, 85], t: 180, l1: [4, -4], pe1: 35, a1: [-6, 75] }], seg: .7 },
  cordanaval: { nome: 'Corda naval', como: ['Pés na largura dos ombros, joelhos levemente dobrados.', 'Suba e desça os braços fazendo ondas na corda, alternados ou juntos.', 'Tronco firme e respiração constante.'], cuidado: 'Ombro sem dor. Se pesar, faça ondas menores.',
    cabo: [116, 92], poses: [{ anc: ['F1', 52, 92], t: 158, l1: [40, -18], a1: [30, 70], a2: [70, 110] }, { anc: ['F1', 52, 92], t: 158, l1: [40, -18], a1: [70, 110], a2: [30, 70] }], seg: .7 }
});
EX.lateralpolia = varia('lateral', 'Elevação lateral na polia', { como: ['De lado para a polia baixa, pegador na mão de fora.', 'Suba o braço para o lado até a altura do ombro.', 'Desça em 2 a 3 segundos. Faça todas e troque.'], cena: [{ t: 'polia', x: 14 }], cabo: [18, 88], eq: [{ t: 'bastao' }],
    poses: [{ anc: ['F1', 65, 92], t: 180, l1: [8, 4], l2: [-8, -4], pe1: 60, pe2: -60, a1: [8, -20], a2: [-35, 50] }, { anc: ['F1', 65, 92], t: 180, l1: [8, 4], l2: [-8, -4], pe1: 60, pe2: -60, a1: [92, 86], a2: [-35, 50] }] });
EX.arnold = varia('desenvsentado', 'Desenvolvimento Arnold', { como: ['Sentado, halteres à frente dos ombros, palmas voltadas para você.', 'Empurre para cima girando as palmas para a frente.', 'Desça fazendo o giro contrário.'], cuidado: 'Carga menor que a do desenvolvimento comum.' });
EX.cavalinho = varia('remada', 'Remada cavalinho', { como: ['Tronco inclinado, peito alto, uma barra ou pegador entre as pernas.', 'Puxe em direção ao abdômen levando os cotovelos para trás.', 'Desça controlando, sem arredondar a coluna.'], cuidado: 'O tronco não sobe para ajudar. Se houver apoio de peito, use.' });
EX.remadaaberta = varia('remadabaixa', 'Remada na polia com pegada aberta', { como: ['Sentado, pés apoiados, barra com as mãos mais afastadas que os ombros.', 'Puxe na direção do peito com os cotovelos abertos.', 'Volte devagar até estender os braços.'] });
/* Preventivos: carga leve, amplitude sem dor */
EX.rotext = { nome: 'Rotação externa de ombro com elástico', como: ['Em pé, de lado para o elástico, cotovelo a 90 graus e colado no corpo (uma toalha entre o braço e o tronco ajuda).', 'Gire o antebraço para fora sem tirar o cotovelo do lugar.', 'Volte em 3 segundos. Faça todas e troque.'], cuidado: 'Elástico leve. Pare antes de qualquer dor.', frente: true, cena: [{ t: 'parede', x: 14 }], cabo: [14, 52], eq: [{ t: 'bastao' }],
  poses: [{ anc: ['F1', 65, 92], t: 180, l1: [8, 4], l2: [-8, -4], pe1: 60, pe2: -60, a1: [6, -80], a2: [-8, -8] }, { anc: ['F1', 65, 92], t: 180, l1: [8, 4], l2: [-8, -4], pe1: 60, pe2: -60, a1: [6, 85], a2: [-8, -8] }], seg: 3.2 };
const SENTADO_ANTEBRACO = (a, b) => EX.desenvsentado.poses.map((p, i) => ({ ...p, a1: [22, i ? b : a] }));
EX.punhoext = varia('desenvsentado', 'Extensão de punho com halter', { como: ['Sentado, antebraço apoiado na coxa, palma para baixo, punho para fora do joelho.', 'Suba o dorso da mão, com ajuda da outra mão se precisar.', 'Desça bem devagar, em 3 a 4 segundos.'], cuidado: 'Comece com 1 kg ou menos. Só o punho se move.', poses: SENTADO_ANTEBRACO(72, 96), seg: 4 });
EX.punhoflex = varia('desenvsentado', 'Flexão de punho com halter', { como: ['Sentado, antebraço apoiado na coxa, palma para cima, punho para fora do joelho.', 'Suba a palma da mão na sua direção.', 'Desça em 3 segundos.'], cuidado: 'Carga leve. Só o punho se move.', poses: SENTADO_ANTEBRACO(76, 100), seg: 3.6 });
EX.pronosup = varia('desenvsentado', 'Rotação do antebraço com halter', { como: ['Sentado, antebraço apoiado na coxa, halter na vertical, segurado por uma das pontas.', 'Gire a palma para cima e depois para baixo, devagar.', 'O cotovelo fica parado o tempo todo.'], cuidado: 'Quanto mais longe a mão do peso, mais difícil. Comece perto.', poses: SENTADO_ANTEBRACO(84, 90), seg: 3.6 });
EX.retracao = { nome: 'Retração do pescoço', como: ['Sentado ou em pé, olhar à frente.', 'Leve o queixo para trás, como se fizesse um queixo duplo, sem baixar a cabeça.', 'Segure 3 a 5 segundos e solte.'], cuidado: 'Movimento pequeno. Pare se houver tontura ou formigamento.', poses: [{ anc: ['F1', 58, 92], t: 180, l1: [0, 0], a1: [0, 0], hd: -22 }, { anc: ['F1', 58, 92], t: 180, l1: [0, 0], a1: [0, 0], hd: 4 }], seg: 3 };
EX.equilibrio = { nome: 'Equilíbrio em um pé', como: ['Em pé perto de um apoio, tire um pé do chão.', 'Mantenha o joelho de apoio levemente dobrado e o quadril alinhado.', 'Fique parado pelo tempo indicado e troque.'], cuidado: 'Tenha uma parede ou barra ao alcance da mão.', cena: [{ t: 'parede', x: 92 }], poses: [{ anc: ['F2', 60, 92], t: 180, l2: [0, 0], l1: [20, -20], a1: [30, 40] }, { anc: ['F2', 60, 92], t: 180, l2: [0, 0], l1: [70, 0], a1: [40, 60] }], seg: 3.6 };
EX.frontalpolia = varia('frontal', 'Elevação frontal na polia', { como: ['De costas para a polia baixa, pegador ao lado da coxa.', 'Suba o braço à frente até a altura do ombro.', 'Desça em 2 a 3 segundos. Faça todas e troque.'], cena: [{ t: 'polia', x: 14 }], cabo: [18, 88], eq: [{ t: 'bastao' }] });
EX.pantmaq = varia('desenvsentado', 'Panturrilha sentada', { como: ['Sentado, ponta dos pés no apoio e peso sobre as coxas.', 'Suba os calcanhares o máximo que conseguir e segure 1 segundo.', 'Desça até alongar, em 2 a 3 segundos.'], cuidado: 'Movimento completo antes de aumentar a carga.', cena: ASSENTO.concat({ t: 'caixa', x: 70, y: 88, w: 14 }), eq: [], poses: [{ p: [52, 65], t: 182, l1: [90, 0], pe1: 70, a1: [30, 80] }, { p: [52, 62], t: 182, l1: [96, 0], pe1: 30, a1: [30, 80] }], seg: 2.4 });
/* Série do ombro: mobilidade, ativação e força em amplitude sem dor */
const FRENTE = { anc: ['F1', 65, 92], t: 180, l1: [8, 4], l2: [-8, -4], pe1: 60, pe2: -60 };
EX.rotbastao = { nome: 'Rotação externa com bastão', como: ['Em pé ou deitado, cotovelos a 90 graus e junto ao corpo, segure um bastão com as duas mãos.', 'Com a mão do lado bom, empurre o bastão para girar o outro antebraço para fora.', 'Pare no começo do alongamento, segure 5 segundos e volte.'], cuidado: 'É alongamento leve. Se doer, diminua a amplitude.', frente: true, eq: [{ t: 'bastao' }, { t: 'bastao', j: 'W2' }], poses: [{ ...FRENTE, a1: [6, 10], a2: [-6, -10] }, { ...FRENTE, a1: [6, 80], a2: [-6, 60] }], seg: 4 };
EX.wallslide = { nome: 'Deslizamento na parede', como: ['De frente para a parede, antebraços apoiados, cotovelos na altura do peito.', 'Deslize os braços para cima enquanto empurra a parede de leve.', 'Pare antes de doer e volte devagar.'], cuidado: 'O ombro não sobe em direção à orelha.', cena: [{ t: 'parede', x: 80 }], poses: [{ anc: ['F1', 60, 92], t: 178, l1: [4, 0], a1: [50, 170] }, { anc: ['F1', 60, 92], t: 178, l1: [4, 0], a1: [140, 172] }], seg: 3.6 };
EX.serratil = { nome: 'Flexão de escápulas na parede', como: ['Mãos na parede na altura do peito, braços estendidos.', 'Sem dobrar os cotovelos, deixe o peito ir à frente juntando as escápulas.', 'Empurre a parede afastando as escápulas e segure 2 segundos.'], cuidado: 'Só as escápulas se movem. Quanto mais longe os pés, mais difícil.', cena: [{ t: 'parede', x: 84 }], poses: [{ anc: ['F1', 48, 92], t: 168, l1: [-12, -12], a1: { alvo: [83, 37] } }, { anc: ['F1', 44, 92], t: 168, l1: [-12, -12], a1: { alvo: [83, 37] } }], seg: 3 };
EX.scaption = varia('lateral', 'Elevação no plano da escápula', { como: ['Em pé, halteres leves, polegares para cima.', 'Suba os braços na diagonal, entre a frente e o lado, até no máximo a altura dos ombros.', 'Desça em 3 segundos.'], cuidado: 'Pare na altura em que não dói. Se o ombro subir para a orelha, reduza a carga.', poses: [{ ...FRENTE, a1: [10, 8], a2: [-10, -8] }, { ...FRENTE, a1: [76, 80], a2: [-76, -80] }], seg: 3.2 });
EX.rotpolia = { ...EX.rotext, nome: 'Rotação externa na polia', como: ['De lado para a polia na altura do cotovelo, cotovelo a 90 graus e colado no corpo.', 'Gire o antebraço para fora sem tirar o cotovelo do lugar.', 'Volte em 3 segundos. Faça todas e troque.'], cena: [{ t: 'polia', x: 12 }], cabo: [16, 52] };
EX.landmine = { nome: 'Desenvolvimento diagonal com barra apoiada', como: ['Uma ponta da barra presa no chão, a outra na mão, na altura do ombro. Um pé à frente.', 'Empurre para a frente e para cima, na diagonal.', 'No final, deixe a escápula acompanhar. Volte em 3 segundos.'], cuidado: 'Só até onde não dói. Comece com a barra vazia ou menos.', cabo: [108, 92], eq: [{ t: 'bastao' }], poses: [{ anc: ['F2', 44, 92], t: 172, l1: [22, -4], l2: [-14, -20], a1: [30, 140] }, { anc: ['F2', 44, 92], t: 168, l1: [22, -4], l2: [-14, -20], a1: [118, 126] }], seg: 3 };
/* ---------- Repertório ampliado (pedido do Pedro, 29/12/2026): mais peso livre, kettlebell, polia e peso do corpo ---------- */
Object.assign(EX, {
  agachsumo: varia('agachamento', 'Agachamento sumô com kettlebell ou halter', { como: ['Pés bem afastados, pontas viradas para fora, peso seguro entre as pernas com os braços soltos.', 'Desça com o tronco alto e os joelhos na direção dos pés.', 'Suba empurrando o chão e contraindo o glúteo.'], cuidado: 'Os joelhos não caem para dentro. Desça até onde o tronco continua alto.', eq: [{ t: 'kb', d: [0, 4] }], poses: [{ anc: ['F1', 64, 92], t: 180, l1: [0, 0], a1: [3, 3] }, { anc: ['F1', 64, 92], t: 152, l1: [74, -24], a1: [4, 4] }] }),
  agachhalteres: varia('agachlivre', 'Agachamento com halteres ao lado do corpo', { como: ['Um halter em cada mão, braços soltos ao lado do corpo, pés na largura dos ombros.', 'Desça levando o quadril para trás e para baixo.', 'Suba empurrando o chão, tronco firme.'], eq: [{ t: 'halter', d: [0, 2] }], poses: [{ anc: ['F1', 64, 92], t: 180, l1: [0, 0], a1: [0, 0] }, { anc: ['F1', 64, 92], t: 142, l1: [78, -25], a1: [0, 0] }] }),
  agachfrontal: varia('agachbarra', 'Agachamento frontal com barra', { como: ['Barra apoiada na frente dos ombros, cotovelos altos.', 'Desça com o tronco o mais alto possível.', 'Suba empurrando o chão sem deixar os cotovelos caírem.'], cuidado: 'Use as travas do suporte. Se o punho incomodar, cruze os braços sobre a barra.', eq: [{ t: 'anilha', j: 'N', d: [4, 3] }], poses: [{ anc: ['F1', 64, 92], t: 180, l1: [0, 0], a1: [70, 190] }, { anc: ['F1', 64, 92], t: 155, l1: [84, -28], a1: [75, 195] }] }),
  afundoreverso: varia('afundohalter', 'Recuo com halteres', { como: ['Em pé, halteres ao lado do corpo. Dê um passo para trás.', 'Desça até o joelho de trás chegar perto do chão.', 'Empurre com a perna da frente e volte à posição em pé. Faça todas e troque.'], cuidado: 'O peso fica na perna da frente. Tronco alto.' }),
  afundolateral: { nome: 'Afundo lateral', base: 'Agachamento', como: ['Em pé, dê um passo largo para o lado.', 'Dobre o joelho desse lado levando o quadril para trás. A outra perna fica estendida.', 'Empurre o chão e volte. Faça todas e troque.'], cuidado: 'Joelho na direção do pé. Com facilidade, segure um halter junto ao peito.', frente: true,
    poses: [{ anc: ['F2', 44, 92], t: 180, l1: [8, 4], l2: [-8, -4], pe1: 60, pe2: -60, a1: [20, -40], a2: [-20, 40] }, { anc: ['F2', 36, 92], t: 176, l1: [66, -20], l2: [-48, -48], pe1: 60, pe2: -60, a1: [30, -60], a2: [-30, 60] }], seg: 3 },
  terrasumo: varia('terra', 'Levantamento terra sumô com barra', { como: ['Pés bem afastados, pontas para fora, mãos na barra por dentro dos joelhos.', 'Peito alto, coluna neutra, barra junto às canelas.', 'Suba empurrando o chão e estendendo o quadril. Desça com controle.'], cuidado: 'Joelhos na direção dos pés. Coluna neutra o tempo todo.', poses: [{ anc: ['F1', 62, 92], t: 180, l1: [0, 0], a1: [0, 0] }, { anc: ['F1', 62, 92], t: 138, l1: [72, -20], a1: [-4, -4] }] }),
  terrakb: varia('terra', 'Levantamento terra com kettlebell', { como: ['Kettlebell no chão, entre os pés, na linha dos tornozelos.', 'Quadril para trás, coluna neutra, segure a alça com os braços esticados.', 'Suba empurrando o chão e devolva o peso ao mesmo lugar.'], cuidado: 'Se a coluna arredondar para alcançar o peso, volte para o kettlebell elevado.', eq: [{ t: 'kb', d: [0, 4] }] }),
  pontehalter: varia('ponte', 'Ponte de glúteo com halter', { como: ['Deitado de barriga para cima, joelhos dobrados, halter apoiado no quadril.', 'Empurre o chão e suba até alinhar joelho, quadril e ombro.', 'Segure 1 a 2 segundos em cima e desça controlando.'], eq: [{ t: 'halter', j: 'P', d: [0, -7] }] }),
  pontebarra: varia('ponte', 'Ponte de glúteo com barra no chão', { como: ['Deitado, joelhos dobrados, barra com proteção apoiada no quadril.', 'Empurre o chão e suba até alinhar joelho, quadril e ombro.', 'Segure 1 segundo em cima e desça controlando.'], cuidado: 'Use proteção na barra. Suba com o glúteo, sem arquear a lombar.', eq: [{ t: 'anilha', j: 'P', d: [0, -8] }] }),
  ponteuni: varia('ponte', 'Ponte de glúteo com uma perna', { como: ['Deitado, um pé apoiado no chão e a outra perna estendida.', 'Suba o quadril com a perna de apoio.', 'Segure 1 segundo e desça. Faça todas e troque.'], cuidado: 'Quadril nivelado, sem cair para o lado da perna livre.', poses: EX.ponte.poses.map((q, i) => ({ ...q, l2: i ? [118, 118] : [110, 110] })) }),
  coicesolo: varia('birddog', 'Coice em quatro apoios', { como: ['Quatro apoios, joelhos abaixo do quadril.', 'Leve um pé em direção ao teto com o joelho dobrado.', 'Desça devagar. Faça todas e troque.'], cuidado: 'A lombar não arqueia: quem sobe é a coxa.', poses: [{ p: [42, 71], t: 100, l1: [0, -90], l2: [0, -90], pe1: -90, a1: [2, 2], a2: [2, 2] }, { p: [42, 71], t: 100, l1: [0, -90], l2: [-85, -178], pe1: -90, a1: [2, 2], a2: [2, 2] }], seg: 2.6 }),
  abdutora: { nome: 'Cadeira abdutora', como: ['Sentado, costas apoiadas, joelhos contra as almofadas.', 'Abra as pernas até onde o quadril permitir e segure 1 segundo.', 'Volte em 2 a 3 segundos, sem bater as placas.'], cuidado: 'Quadril encostado no banco o tempo todo.', frente: true,
    cena: [{ t: 'banco', x: 48, y: 72, w: 24 }], poses: [{ p: [60, 68], t: 180, l1: [14, 0], l2: [-14, 0], pe1: 60, pe2: -60, a1: [16, 4], a2: [-16, -4] }, { p: [60, 68], t: 180, l1: [58, 8], l2: [-58, -8], pe1: 60, pe2: -60, a1: [16, 4], a2: [-16, -4] }], seg: 2.8 },
  passoelastico: { nome: 'Passo lateral com elástico', como: ['Elástico acima dos joelhos, joelhos levemente dobrados.', 'Dê passos curtos para o lado mantendo o elástico esticado.', 'Faça todos para um lado e volte para o outro.'], cuidado: 'Os joelhos não caem para dentro e os pés não se encostam.', frente: true,
    poses: [{ anc: ['F2', 52, 92], t: 180, l1: [8, 4], l2: [-8, -4], pe1: 60, pe2: -60, a1: [30, -60], a2: [-30, 60] }, { anc: ['F2', 52, 92], t: 180, l1: [26, 18], l2: [-14, -10], pe1: 60, pe2: -60, a1: [30, -60], a2: [-30, 60] }], seg: 1.8 },
  supinoinclinadobarra: varia('supinoinclinado', 'Supino inclinado com barra', { como: ['Banco inclinado entre 30 e 45 graus, escápulas juntas.', 'Desça a barra até a parte alta do peito.', 'Empurre para cima até estender os braços.'], cuidado: 'Peça ajuda para tirar e devolver a barra quando a carga for alta.', eq: [{ t: 'anilha' }] }),
  supinoneutro: varia('supino', 'Supino com halteres e pegada neutra', { como: ['Deitado no banco, palmas viradas uma para a outra.', 'Desça os halteres perto do corpo, cotovelos apontando para os pés.', 'Empurre até estender os braços.'] }),
  crucifixoinclinado: varia('crucifixo', 'Crucifixo inclinado com halteres', { como: ['Banco entre 30 e 45 graus, halteres acima do peito, cotovelos levemente dobrados.', 'Abra os braços em arco até sentir o peito alongar.', 'Feche no mesmo arco.'] }),
  desenvbarra: varia('desenvolvimento', 'Desenvolvimento em pé com barra', { como: ['Em pé, barra na frente dos ombros, pés na largura do quadril.', 'Empurre para cima passando a barra rente ao rosto.', 'Desça controlando até os ombros.'], cuidado: 'Abdômen e glúteos firmes. A lombar não arqueia para ajudar.', eq: [{ t: 'anilha' }] }),
  desenvkbuni: varia('desenvolvimento', 'Desenvolvimento com kettlebell, um braço', { como: ['Em pé, kettlebell apoiado no antebraço, na altura do ombro.', 'Empurre para cima até estender o braço.', 'Desça controlando. Faça todas e troque.'], cuidado: 'O tronco não inclina para o lado. Punho reto.', eq: [{ t: 'kb' }], poses: EX.desenvolvimento.poses.map(q => ({ ...q, a2: [14, 30] })) }),
  tricepscorda: varia('tricepspolia', 'Tríceps na polia com corda', { como: ['De frente para a polia alta, cotovelos junto ao corpo.', 'Empurre a corda para baixo e abra as mãos no final.', 'Volte até os cotovelos chegarem perto de 90 graus.'] }),
  tricepscoice: { nome: 'Tríceps coice com halteres', como: ['Tronco inclinado, coluna neutra, braços colados ao corpo.', 'Estenda os cotovelos levando os halteres para trás.', 'Volte devagar.'], cuidado: 'Carga leve. O braço fica parado; quem se move é o antebraço.', eq: [{ t: 'halter' }], poses: [{ anc: ['F1', 60, 92], t: 122, l1: [28, -10], a1: [-58, 10] }, { anc: ['F1', 60, 92], t: 122, l1: [28, -10], a1: [-58, -62] }], seg: 2.4 },
  remadapoliauni: varia('remadabaixa', 'Remada na polia com um braço', { como: ['Sentado, pés apoiados, pegador em uma das mãos.', 'Puxe até a lateral do abdômen levando o cotovelo para trás.', 'Volte devagar. Faça todas e troque.'], cuidado: 'O tronco não gira para ajudar.' }),
  remadafita: { nome: 'Remada na fita suspensa', base: 'Remada curvada', como: ['Segure as alças, corpo inclinado para trás, em linha reta.', 'Puxe o peito em direção às mãos juntando as escápulas.', 'Volte devagar até estender os braços.'], cuidado: 'Quanto mais em pé, mais fácil. O quadril não cai.', cabo: [88, 4], eq: [{ t: 'bastao' }], poses: [{ p: [58, 68], t: 130, l1: [-48, -48], pe1: 150, a1: { alvo: [86, 48] } }, { p: [55, 62], t: 142, l1: [-36, -36], pe1: 150, a1: { alvo: [82, 46] } }], seg: 2.6 },
  puxadasupinada: varia('puxada', 'Puxada na polia com pegada invertida', { como: ['Sentado, coxas presas, palmas viradas para você, mãos na largura dos ombros.', 'Puxe a barra até a altura do queixo, cotovelos perto do corpo.', 'Volte controlando até estender os braços.'] }),
  puxadauni: varia('puxada', 'Puxada na polia com um braço', { como: ['Sentado ou ajoelhado, pegador em uma das mãos.', 'Puxe levando o cotovelo em direção ao quadril.', 'Volte controlando. Faça todas e troque.'], cuidado: 'O tronco fica parado, sem inclinar para o lado.' }),
  crucifixoinvmaq: varia('peckdeck', 'Crucifixo invertido na máquina', { como: ['De frente para o encosto, peito apoiado, braços à frente na altura dos ombros.', 'Abra os braços para trás juntando as escápulas.', 'Volte em 2 a 3 segundos.'], cuidado: 'Carga leve, ombros longe das orelhas.', poses: EX.peckdeck.poses.slice().reverse() }),
  roscaalternada: varia('rosca', 'Rosca alternada com halteres', { como: ['Em pé, halteres ao lado do corpo.', 'Suba um halter girando a palma para cima e desça.', 'Repita com o outro braço. As repetições contam para cada lado.'], poses: [{ anc: ['F1', 60, 92], t: 180, l1: [0, 0], a1: [2, 8], a2: [6, 60] }, { anc: ['F1', 60, 92], t: 180, l1: [0, 0], a1: [6, 145], a2: [2, 8] }] }),
  roscabarra: varia('rosca', 'Rosca direta com barra', { como: ['Em pé, barra à frente das coxas, palmas para a frente.', 'Dobre os cotovelos levando a barra até perto dos ombros.', 'Desça em 2 a 3 segundos.'], eq: [{ t: 'bastao' }] }),
  pranchatoque: varia('flexao', 'Prancha alta com toque no ombro', { base: '', como: ['Posição de flexão, mãos abaixo dos ombros, pés um pouco afastados.', 'Tire uma mão do chão e toque o ombro do outro lado.', 'Alterne sem deixar o quadril balançar.'], cuidado: 'Mais fácil com as mãos num banco.', poses: [{ p: [55, 74], t: 113, l1: [-67, -67], pe1: 30, a1: { alvo: [79, 91] }, a2: { alvo: [79, 91] } }, { p: [55, 74], t: 113, l1: [-67, -67], pe1: 30, a1: [30, 160], a2: { alvo: [79, 91] } }], seg: 2.4 }),
  malauni: varia('fazendeiro', 'Caminhada com peso de um lado só', { como: ['Um peso em uma das mãos, tronco alto.', 'Caminhe com passos curtos sem inclinar para o lado.', 'Troque de mão e volte.'], cuidado: 'O trabalho é não deixar o corpo tombar. Pegue o peso dobrando quadril e joelhos.' }),
  rotacaopolia: { nome: 'Rotação de tronco na polia', como: ['De lado para a polia na altura do peito, braços estendidos à frente.', 'Gire o tronco levando as mãos para o outro lado.', 'Volte devagar. Faça todas e troque.'], cuidado: 'O quadril acompanha de leve; a lombar não torce sozinha.', frente: true, cena: [{ t: 'polia', x: 12 }], cabo: [16, 42], eq: [{ t: 'bastao' }], poses: [{ anc: ['F1', 65, 92], t: 180, l1: [8, 4], l2: [-8, -4], pe1: 60, pe2: -60, a1: [-70, -80], a2: [-80, -84] }, { anc: ['F1', 65, 92], t: 180, l1: [8, 4], l2: [-8, -4], pe1: 60, pe2: -60, a1: [80, 84], a2: [70, 80] }], seg: 2.8 }
});
EX.agachamento.nome = 'Agachamento goblet';
EX.corrida.nome = 'Corrida na esteira ou na rua';
EX.terra.nome = 'Levantamento terra com barra';
EX.remada.nome = 'Remada curvada com barra';
EX.hipthrust.nome = 'Hip thrust com barra';

/* ---------- Ficha técnica de cada exercício ----------
   [grupo, material, nível mínimo (0 iniciante, 1 intermediário, 2 avançado), regiões em que NÃO entra, onde sentir]
   grupo: peito (isolados), pant (panturrilha), agach, uni, terra, hip, gluteo, supino, ombro, triceps, remada, vert, biceps, post, core, pot, cardio, mob, ativ, calma */
const FICHA = {
  agachamento: ['agach', 'halter', 0, '', 'coxas e glúteos'], agachlivre: ['agach', 'livre', 0, '', 'coxas e glúteos'], agachbarra: ['agach', 'barra', 1, 'joelho lombar ombro cervical quadril', 'coxas, glúteos e tronco'],
  boxsquat: ['agach', 'livre', 0, '', 'coxas e glúteos'], legpress: ['agach', 'maq', 0, '', 'coxas e glúteos'], agachsalto: ['pot', 'livre', 1, 'joelho lombar tornozelo quadril', 'pernas, com velocidade'],
  extensora: ['uni', 'maq', 0, 'joelho', 'frente da coxa'], afundo: ['uni', 'livre', 0, 'joelho quadril', 'coxas e glúteos'], afundohalter: ['uni', 'halter', 1, 'joelho quadril', 'coxas e glúteos'], passada: ['uni', 'halter', 1, 'joelho quadril tornozelo', 'coxas e glúteos'],
  bulgaro: ['uni', 'livre', 1, 'joelho quadril tornozelo', 'coxa e glúteo da perna da frente'], bulgarohalter: ['uni', 'halter', 1, 'joelho quadril tornozelo', 'coxa e glúteo da perna da frente'], stepup: ['uni', 'livre', 0, 'joelho', 'coxa e glúteo da perna de cima'], stepuphalter: ['uni', 'halter', 1, 'joelho', 'coxa e glúteo da perna de cima'],
  terra: ['terra', 'barra', 1, 'lombar', 'glúteos, posterior da coxa e costas'], terrahalter: ['terra', 'halter', 0, 'lombar', 'glúteos e posterior da coxa'], terraalto: ['terra', 'halter', 0, '', 'glúteos e posterior da coxa'], terraromeno: ['terra', 'barra', 1, 'lombar', 'posterior da coxa e glúteos'], terraromenohalter: ['terra', 'halter', 0, 'lombar', 'posterior da coxa e glúteos'],
  terrauni: ['terra', 'livre', 1, 'lombar tornozelo', 'posterior da coxa e glúteo'], terraunihalter: ['terra', 'halter', 1, 'lombar tornozelo', 'posterior da coxa e glúteo'], pullthrough: ['terra', 'polia', 0, 'lombar', 'glúteos'],
  mesaflexora: ['gluteo', 'maq', 0, 'lombar', 'posterior da coxa'], flexora: ['gluteo', 'maq', 0, '', 'posterior da coxa'], coice: ['gluteo', 'polia', 0, 'lombar', 'glúteo'], abducao: ['gluteo', 'polia', 0, 'tornozelo', 'lateral do quadril'], abducaosolo: ['gluteo', 'livre', 0, '', 'lateral do quadril'],
  hipthrust: ['hip', 'barra', 1, '', 'glúteos'], hipthrusthalter: ['hip', 'halter', 0, '', 'glúteos'], hipthrustmaq: ['hip', 'maq', 0, '', 'glúteos'], hipthrustuni: ['hip', 'livre', 1, 'lombar', 'glúteo da perna de apoio'],
  supino: ['supino', 'halter', 0, 'ombro', 'peito e tríceps'], supinobarra: ['supino', 'barra', 1, 'ombro punho', 'peito e tríceps'], supinoinclinado: ['supino', 'halter', 1, 'ombro', 'parte alta do peito e ombros'], supinomaq: ['supino', 'maq', 0, 'ombro', 'peito e tríceps'], supinochao: ['supino', 'halter', 0, '', 'peito e tríceps'],
  crucifixo: ['peito', 'halter', 0, 'ombro', 'peito'], crossover: ['peito', 'polia', 0, 'ombro', 'peito'], peckdeck: ['peito', 'maq', 0, 'ombro', 'peito'], hack: ['agach', 'maq', 1, 'joelho', 'coxas e glúteos'], panturrilha: ['pant', 'livre', 0, 'tornozelo', 'panturrilhas'],
  flexao: ['supino', 'livre', 1, 'ombro punho', 'peito, tríceps e abdômen'], flexaoinclinada: ['supino', 'livre', 0, 'ombro punho', 'peito, tríceps e abdômen'],
  desenvolvimento: ['ombro', 'halter', 1, 'ombro cervical lombar', 'ombros e tríceps'], desenvsentado: ['ombro', 'halter', 0, 'ombro cervical', 'ombros e tríceps'], desenvmaq: ['ombro', 'maq', 0, 'ombro cervical', 'ombros e tríceps'], lateral: ['ombro', 'halter', 0, 'ombro cervical', 'lateral dos ombros'],
  lateralpolia: ['ombro', 'polia', 0, 'ombro cervical', 'lateral dos ombros'], frontal: ['ombro', 'halter', 0, 'ombro cervical', 'frente dos ombros'], arnold: ['ombro', 'halter', 1, 'ombro cervical', 'ombros e tríceps'],
  tricepspolia: ['triceps', 'polia', 0, '', 'tríceps'], tricepsfrances: ['triceps', 'halter', 1, 'ombro cervical punho', 'tríceps'], tricepshalter: ['triceps', 'halter', 0, 'punho', 'tríceps'],
  frontalpolia: ['ombro', 'polia', 0, 'ombro cervical', 'frente dos ombros'], pantmaq: ['pant', 'maq', 0, 'tornozelo', 'panturrilhas'],
  rotbastao: ['mob', 'livre', 0, '', 'frente do ombro'], wallslide: ['ativ', 'livre', 0, '', 'escápulas e ombros'], serratil: ['ativ', 'livre', 0, 'punho', 'lateral das costelas (serrátil)'],
  scaption: ['omb', 'halter', 0, 'cervical', 'ombros'], rotpolia: ['omb', 'polia', 0, '', 'parte de trás do ombro'], landmine: ['omb', 'barra', 0, 'cervical', 'ombros e parte de cima do peito'],
  cavalinho: ['remada', 'maq', 1, 'lombar', 'costas e bíceps'], remadaaberta: ['remada', 'polia', 0, '', 'costas e parte de trás dos ombros'],
  rotext: ['prev', 'livre', 0, '', 'parte de trás do ombro'], punhoext: ['prev', 'halter', 0, '', 'parte de cima do antebraço'], punhoflex: ['prev', 'halter', 0, '', 'parte de baixo do antebraço'], pronosup: ['prev', 'halter', 0, '', 'antebraço'], retracao: ['prev', 'livre', 0, '', 'frente e base do pescoço'], equilibrio: ['prev', 'livre', 0, '', 'pé, tornozelo e quadril'],
  remada: ['remada', 'barra', 1, 'lombar', 'costas e bíceps'], remadahalter: ['remada', 'halter', 0, 'lombar', 'costas e bíceps'], remadauni: ['remada', 'halter', 0, '', 'costas e bíceps'], remadabaixa: ['remada', 'polia', 0, '', 'costas e bíceps'], remadamaq: ['remada', 'maq', 0, '', 'costas e bíceps'], remadaapoiada: ['remada', 'halter', 0, '', 'costas e bíceps'],
  puxada: ['vert', 'polia', 0, 'ombro', 'costas e bíceps'], puxadaneutra: ['vert', 'polia', 0, '', 'costas e bíceps'], barrafixa: ['vert', 'barra', 2, 'ombro punho', 'costas e bíceps'], graviton: ['vert', 'maq', 1, 'ombro', 'costas e bíceps'], pulldown: ['vert', 'polia', 0, 'ombro', 'costas'], pullover: ['vert', 'halter', 0, 'ombro', 'costas e peito'],
  facepull: ['post', 'polia', 0, '', 'parte de trás dos ombros'], crucifixoinv: ['post', 'halter', 0, 'lombar', 'parte de trás dos ombros'], ybrucos: ['post', 'livre', 0, 'ombro', 'parte alta das costas'],
  rosca: ['biceps', 'halter', 0, '', 'bíceps'], roscapolia: ['biceps', 'polia', 0, '', 'bíceps'], martelo: ['biceps', 'halter', 0, '', 'bíceps e antebraço'],
  prancha: ['core', 'livre', 0, '', 'abdômen e glúteos'], pranchalateral: ['core', 'livre', 0, 'ombro', 'lateral do tronco'], deadbug: ['core', 'livre', 0, '', 'abdômen'], birddog: ['core', 'livre', 0, 'punho', 'abdômen, costas e glúteos'], pallof: ['core', 'polia', 0, '', 'abdômen'], fazendeiro: ['core', 'halter', 0, '', 'tronco inteiro e pegada'],
  arremessopeito: ['pot', 'mball', 0, 'ombro punho', 'peito e braços, com velocidade'], slam: ['pot', 'mball', 0, 'lombar ombro', 'corpo inteiro, com velocidade'], kbswing: ['pot', 'halter', 1, 'lombar ombro', 'glúteos, com velocidade'], saltocaixa: ['pot', 'livre', 1, 'joelho tornozelo lombar quadril', 'pernas, com velocidade'],
  burpee: ['cardio', 'livre', 0, 'joelho lombar ombro punho', 'corpo inteiro'], escalador: ['cardio', 'livre', 0, 'ombro punho', 'abdômen e pernas'], skipping: ['cardio', 'livre', 0, 'joelho tornozelo quadril', 'pernas e fôlego'], corrida: ['cardio', 'cardio', 0, 'joelho tornozelo quadril lombar', 'pernas e fôlego'],
  esteira: ['cardio', 'cardio', 0, 'tornozelo', 'pernas e fôlego'], bike: ['cardio', 'cardio', 0, '', 'pernas e fôlego'], remoergo: ['cardio', 'cardio', 0, 'lombar', 'corpo inteiro'], eliptico: ['cardio', 'cardio', 0, '', 'corpo inteiro, sem impacto'], escada: ['cardio', 'cardio', 0, 'joelho', 'pernas e fôlego'], corda: ['cardio', 'livre', 1, 'joelho tornozelo', 'panturrilhas e fôlego'], cordanaval: ['cardio', 'maq', 0, 'ombro', 'braços, tronco e fôlego'],
  gatocamelo: ['mob', 'livre', 0, 'punho', 'coluna'], avancorot: ['mob', 'livre', 0, 'joelho punho', 'quadril e parte alta das costas'], agachprofundo: ['mob', 'livre', 0, 'joelho', 'quadril e tornozelos'], ombrotoalha: ['mob', 'livre', 0, '', 'ombros'], pendulo: ['mob', 'livre', 0, '', 'quadril'],
  ponte: ['ativ', 'livre', 0, '', 'glúteos'],
  alongposterior: ['calma', 'livre', 0, '', 'posterior da coxa'], alongquadril: ['calma', 'livre', 0, 'joelho', 'frente do quadril'], alongpeitoral: ['calma', 'livre', 0, '', 'peito'], respiracao: ['calma', 'livre', 0, '', 'respiração']
};
/* Repertório ampliado: só entra nas séries montadas a partir de 29/12/2026 (motor 2) */
const FICHA_NOVOS = {
  agachsumo: ['agach', 'halter', 0, 'quadril', 'glúteos, coxas e parte de dentro da coxa'], agachhalteres: ['agach', 'halter', 0, '', 'coxas e glúteos'], agachfrontal: ['agach', 'barra', 2, 'joelho lombar ombro cervical quadril punho', 'frente da coxa e tronco'],
  afundoreverso: ['uni', 'halter', 0, 'joelho quadril', 'coxa e glúteo da perna da frente'], afundolateral: ['uni', 'livre', 1, 'joelho quadril tornozelo', 'glúteos e parte de dentro da coxa'],
  terrasumo: ['terra', 'barra', 1, 'lombar quadril', 'glúteos, parte de dentro da coxa e costas'], terrakb: ['terra', 'halter', 0, 'lombar', 'glúteos e posterior da coxa'],
  pontehalter: ['hip', 'halter', 0, '', 'glúteos'], pontebarra: ['hip', 'barra', 1, '', 'glúteos'], ponteuni: ['hip', 'livre', 0, 'lombar', 'glúteo da perna de apoio'],
  coicesolo: ['gluteo', 'livre', 0, 'punho joelho', 'glúteo'], abdutora: ['gluteo', 'maq', 0, 'quadril', 'lateral do quadril e glúteos'], passoelastico: ['gluteo', 'livre', 0, 'tornozelo', 'lateral do quadril'],
  supinoinclinadobarra: ['supino', 'barra', 1, 'ombro punho', 'parte alta do peito e ombros'], supinoneutro: ['supino', 'halter', 0, 'ombro', 'peito e tríceps'], crucifixoinclinado: ['peito', 'halter', 0, 'ombro', 'parte alta do peito'],
  desenvbarra: ['ombro', 'barra', 2, 'ombro cervical lombar punho', 'ombros, tríceps e tronco'], desenvkbuni: ['ombro', 'halter', 1, 'ombro cervical lombar punho', 'ombro, tríceps e tronco'],
  tricepscorda: ['triceps', 'polia', 0, '', 'tríceps'], tricepscoice: ['triceps', 'halter', 0, 'lombar', 'tríceps'],
  remadapoliauni: ['remada', 'polia', 0, '', 'costas e bíceps'], remadafita: ['remada', 'livre', 0, '', 'costas, bíceps e tronco'], puxadasupinada: ['vert', 'polia', 0, 'ombro punho', 'costas e bíceps'], puxadauni: ['vert', 'polia', 0, 'ombro', 'costas e bíceps'],
  crucifixoinvmaq: ['post', 'maq', 0, 'ombro', 'parte de trás dos ombros'], roscaalternada: ['biceps', 'halter', 0, '', 'bíceps'], roscabarra: ['biceps', 'barra', 0, 'punho', 'bíceps'],
  pranchatoque: ['core', 'livre', 1, 'ombro punho', 'abdômen e ombros'], malauni: ['core', 'halter', 0, '', 'lateral do tronco e pegada'], rotacaopolia: ['core', 'polia', 1, 'lombar', 'lateral do abdômen']
};
Object.assign(FICHA, FICHA_NOVOS);
Object.keys(EX).forEach(id => {
  const f = FICHA[id]; if (!f) { delete EX[id]; return; }
  Object.assign(EX[id], { g: f[0], eq2: f[1], niv: f[2], evita: f[3] ? f[3].split(' ') : [], sente: f[4], novo: !!FICHA_NOVOS[id], video: EX[id].video || '' });
});

/* Terra romeno fora (decisão do Pedro, 29/12/2026): o terra é o tradicional com barra, e o kettlebell elevado é o educativo para chegar nele.
   A ficha continua aqui só para mostrar as séries antigas que ainda o têm; nenhuma série nova recebe. */
['terraromeno', 'terraromenohalter'].forEach(id => { EX[id].fora = true; });
const TROCA_ROMENO = { terrahalter: 'terraalto|terrahalter|terrahalter', terraromeno: 'terraalto|terra|terra', terraromenohalter: 'terraalto|terrasumo|terraunihalter' };
/* Material que nem toda academia tem: só entra quando o aluno marcou na avaliação */
const PESO = { terrakb: 'kettlebell', desenvkbuni: 'kettlebell', passoelastico: 'elastico', remadafita: 'fita' };
/* Saltos: saem para quem aceita só um pouco de impacto */
const IMPACTO_ALTO = /^burpee|^agachsalto|^saltocaixa|^corda$/;
/* 60 anos ou mais AINDA SEM CONDICIONAMENTO (iniciante, voltando de pausa, com dor, lesão ou carga leve). Idade sozinha não limita (Pedro, 30/12/2026): 60+ condicionado treina pesado. Só no motor 2. Proposta a validar.
   Cargas altas, de 70 a 85%, são progressão prevista também para idosos (Fragala e col., 2019).
   2 a 3 séries por exercício e parte do trabalho com velocidade: posição da NSCA, Fragala e col., J Strength Cond Res 2019. Potência com 40 a 70% da carga ajuda um pouco mais a função: Balachandran e col., JAMA Netw Open 2022 (certeza baixa).
   Equilíbrio e força funcional na semana, para prevenir quedas: diretriz da OMS, Bull e col., Br J Sports Med 2020.
   Ficar sem impacto nem exercício de muito equilíbrio com carga no automático é critério de segurança nosso, não dos artigos: a direção pode colocar à mão. */
const IDADE_60 = { fora: /^burpee|^agachsalto|^saltocaixa|^corda$|^skipping|^corrida|^escalador|^slam/, foraBase: /^bulgaro|^passada|^afundolateral|^terrauni|^hipthrustuni|^agachfrontal|^pranchatoque|^desenvbarra/, metodos: [['BAS', 'DUP', 'VEL', 'PAU'], ['DUP', 'VEL', 'PAU', 'CAD'], ['DUP', 'VEL', 'PAU', 'CAD']], semMetab: /Tabata|Por tempo|Escada de|Chipper/ };
/* Métodos simples, de controle, para quem volta de uma pausa, já se machucou treinando ou tem dor que ninguém avaliou */
const MANSOS = [['BAS', 'DUP', 'PAU', 'CAD'], ['DUP', 'PAU', 'CAD'], ['PAU', 'CAD']];
/* O que o aluno escreveu em "algum outro?": [como costuma ser escrito, o que sai] */
const EVITA_TXT = [[/extensora/, /^extensora/], [/flexora/, /^(mesa)?flexora/], [/leg ?press/, /^legpress/], [/\bhack/, /^hack/], [/bulgaro/, /^bulgaro/], [/afundo|passada|avanco/, /^afundo|^passada/], [/step|subida no banco|caixote/, /^stepup/], [/remada curvada/, /^remada(halter)?$/], [/pulldown/, /^pulldown/], [/pullover/, /^pullover/], [/crucifixo/, /^crucifixo|^crossover/], [/voador|peck/, /^peckdeck|^crucifixoinvmaq/], [/elevacao lateral/, /^lateral/], [/elevacao frontal/, /^frontal/], [/frances/, /^tricepsfrances/], [/panturrilha/, /^panturrilha|^pantmaq/], [/prancha/, /^prancha/], [/flex(ao|oes) de braco|\bflexoes/, /^flexao/], [/barra fixa/, /^barrafixa|^graviton/], [/graviton/, /^graviton/], [/abdutora/, /^abdutora/], [/coice/, /^coice|^tricepscoice/], [/hip ?thrust|elevacao pelvica/, /^hipthrust/], [/\bterra\b/, /^terra/], [/supino (reto )?com barra|supino reto/, /^supinobarra/], [/agachamento (livre|com barra)/, /^agachbarra|^agachfrontal/], [/burpee/, /^burpee/], [/corrida|correr/, /^corrida/], [/pular|salto|corda de/, /^corda$|^agachsalto|^saltocaixa|^burpee|^skipping/]];
/* Exercícios que o aluno pediu para evitar */
const EVITAR = { agachbarra: /^agachbarra|^agachfrontal/, afundo: /^afundo|^passada|^bulgaro/, supinobarra: /^supino(inclinado)?barra/, hipthrust: /^hipthrust/, flexao: /^flexao/, prancha: /^prancha/, barrafixa: /^barrafixa|^graviton/, burpee: /^burpee|^agachsalto|^saltocaixa|^corda$|^skipping/, corrida: /^corrida/ };

/* =====================================================================
   BANCO DE TREINOS · Sistema Orla de Treinamento Integrado, versão academia
   Bloco A = empurrada + quadril · Bloco B = puxada + joelho · Bloco C = metabólico
   Um treino do banco = SELEÇÃO de exercícios × MÉTODO × nível. "a|b|c" = iniciante|intermediário|avançado.
   PROPOSTA: precisa da validação técnica do Pedro antes de ir para alunos.
   ===================================================================== */
const BANCO_STATUS = 'proposta';          // troque para 'validado' depois da aprovação técnica
const NIVEIS = ['Iniciante', 'Intermediário', 'Avançado'];
const NIV_COD = ['INI', 'INT', 'AVA'];
// quem apoia ou força o punho também sobrecarrega o cotovelo
Object.keys(EX).forEach(id => { const e = EX[id]; if (e.evita.indexOf('punho') >= 0 || ['barrafixa', 'graviton', 'cavalinho', 'slam', 'kbswing', 'cordanaval', 'remoergo'].indexOf(id) >= 0) e.evita = e.evita.concat('cotovelo'); });
const BLOCOS = { A: 'Empurrada + quadril', B: 'Puxada + joelho', C: 'Metabólico', P: 'Dia de perna' };
/* Superior e inferior em dias alternados (regra do Pedro, 28/12/2026): cada bloco do Sistema Orla vira dois treinos.
   A = empurrada (AP) e quadril (AQ); B = puxada (BP) e joelho (BJ). Nesta ordem nunca há dois dias seguidos de superior, nem quando o rodízio recomeça. */
const ROTULOS = { AP: 'Superior · empurrada', AQ: 'Inferior · quadril', BP: 'Superior · puxada', BJ: 'Inferior · joelho', AS: 'Superior · completo', BI: 'Inferior · completo' };
const nivelDe = (s, n) => { const p = String(s).split('|'); return p.length > 1 ? p[Math.min(n, p.length - 1)] : p[0]; };

/* Seleções. princ = os exercícios base do bloco, na ordem; comp = complementares, por prioridade de tempo */
const SELECOES = {
  A: [
    { id: 'A1', nome: 'Base com barra', princ: ['hipthrusthalter|hipthrust|hipthrust', 'supino|supinobarra|supinobarra', 'terrahalter|terraromeno|terra'], comp: ['desenvsentado|desenvolvimento|desenvolvimento', 'prancha|pallof|pallof', 'tricepspolia'] },
    { id: 'A2', nome: 'Máquinas e polias', princ: ['hipthrustmaq', 'supinomaq', 'pullthrough'], comp: ['desenvmaq', 'pallof', 'tricepspolia'] },
    { id: 'A3', nome: 'Halteres', princ: ['supino|supinoinclinado|supinoinclinado', 'terraromenohalter', 'hipthrusthalter'], comp: ['lateral', 'deadbug|fazendeiro|fazendeiro', 'tricepshalter|tricepsfrances|tricepsfrances'] },
    { id: 'A4', nome: 'Ênfase no terra', princ: ['terrahalter|terra|terra', 'supinomaq|supinoinclinado|supinobarra', 'hipthrustmaq|hipthrusthalter|hipthrustuni'], comp: ['desenvmaq|desenvsentado|desenvolvimento', 'prancha|pranchalateral|pranchalateral', 'flexora|mesaflexora|mesaflexora'] },
    { id: 'A5', nome: 'Uma perna de cada vez', princ: ['hipthrusthalter|hipthrustuni|hipthrustuni', 'supino|supino|supinobarra', 'terraromenohalter|terraunihalter|terraunihalter'], comp: ['lateral|desenvolvimento|desenvolvimento', 'birddog|pallof|pallof', 'coice'] },
    { id: 'A6', nome: 'Glúteo e ombro', princ: ['hipthrustmaq|hipthrust|hipthrust', 'desenvsentado|desenvolvimento|desenvolvimento', 'pullthrough|terraromeno|terraromeno'], comp: ['supinomaq|supinoinclinado|supinoinclinado', 'abducao', 'pranchalateral'] },
    { id: 'A7', nome: 'Ênfase no supino', princ: ['supinomaq|supinobarra|supinobarra', 'hipthrusthalter|hipthrusthalter|hipthrust', 'terraromenohalter|terraromenohalter|terraromeno'], comp: ['flexaoinclinada|flexao|flexao', 'tricepshalter|tricepspolia|tricepspolia', 'deadbug'] },
    { id: 'A8', nome: 'Posterior e empurrada', princ: ['terraromenohalter|terraromeno|terraromeno', 'supinochao|supinoinclinado|supinobarra', 'hipthrustmaq|hipthrustmaq|hipthrust'], comp: ['mesaflexora', 'lateral', 'fazendeiro'] },
    { id: 'A9', nome: 'Terra sumô e ponte', princ: ['terraalto|terrasumo|terrasumo', 'supino|supinoinclinado|supinoinclinadobarra', 'pontehalter|pontebarra|pontebarra'], comp: ['desenvsentado|arnold|desenvbarra', 'abdutora', 'malauni'] },
    { id: 'A10', nome: 'Kettlebell e halteres', princ: ['terrakb|terrakb|terra', 'supinoneutro', 'hipthrusthalter|hipthrustuni|hipthrustuni'], comp: ['desenvsentado|desenvkbuni|desenvkbuni', 'lateral', 'deadbug|pranchatoque|pranchatoque'] },
    { id: 'A11', nome: 'Inclinado e glúteo', princ: ['hipthrustmaq|hipthrust|hipthrust', 'supinomaq|supinoinclinadobarra|supinoinclinadobarra', 'terrahalter|terraunihalter|terraunihalter'], comp: ['desenvmaq|desenvsentado|arnold', 'lateralpolia', 'tricepscorda'] },
    { id: 'A12', nome: 'Barra livre', princ: ['terrahalter|terra|terra', 'supino|supinobarra|supinobarra', 'pontehalter|pontebarra|hipthrust'], comp: ['desenvmaq|desenvolvimento|desenvbarra', 'flexora', 'deadbug|rotacaopolia|rotacaopolia'] }
  ],
  B: [
    { id: 'B1', nome: 'Base com barra', princ: ['agachamento|agachbarra|agachbarra', 'remadahalter|remada|remada'], comp: ['puxada|puxada|barrafixa', 'stepup|afundohalter|bulgarohalter', 'prancha', 'rosca'] },
    { id: 'B2', nome: 'Máquinas e polias', princ: ['legpress', 'remadamaq'], comp: ['puxadaneutra', 'extensora', 'pallof', 'roscapolia'] },
    { id: 'B3', nome: 'Halteres', princ: ['agachamento', 'remadauni'], comp: ['afundo|bulgarohalter|bulgarohalter', 'pullover', 'deadbug', 'martelo'] },
    { id: 'B4', nome: 'Ênfase na remada', princ: ['remadabaixa|remada|remada', 'agachamento|legpress|agachbarra'], comp: ['puxadaneutra|graviton|barrafixa', 'facepull', 'stepup|stepuphalter|stepuphalter', 'birddog'] },
    { id: 'B5', nome: 'Uma perna de cada vez', princ: ['boxsquat|bulgarohalter|bulgarohalter', 'remadauni'], comp: ['afundo|stepuphalter|passada', 'puxada', 'pranchalateral', 'rosca'] },
    { id: 'B6', nome: 'Costas em destaque', princ: ['legpress|agachamento|agachbarra', 'remadaapoiada'], comp: ['puxada|graviton|barrafixa', 'facepull|crucifixoinv|crucifixoinv', 'pulldown', 'prancha'] },
    { id: 'B7', nome: 'Pernas em destaque', princ: ['agachamento|agachbarra|agachbarra', 'remadabaixa'], comp: ['legpress', 'puxadaneutra', 'extensora', 'pallof'] },
    { id: 'B8', nome: 'Controle e postura', princ: ['boxsquat|agachamento|agachamento', 'remadaapoiada|remadaapoiada|remada'], comp: ['pulldown', 'stepup|passada|passada', 'facepull', 'fazendeiro'] },
    { id: 'B9', nome: 'Agachamento sumô', princ: ['agachsumo', 'remadapoliauni'], comp: ['puxadasupinada', 'afundoreverso', 'crucifixoinvmaq', 'roscaalternada'] },
    { id: 'B10', nome: 'Agachamento frontal', princ: ['agachamento|agachamento|agachfrontal', 'remadaapoiada|cavalinho|cavalinho'], comp: ['puxadauni', 'stepup|stepuphalter|bulgarohalter', 'malauni', 'roscabarra'] },
    { id: 'B11', nome: 'Halteres e fita', princ: ['agachhalteres|agachhalteres|agachbarra', 'remadafita'], comp: ['puxada|graviton|barrafixa', 'afundoreverso|afundolateral|afundolateral', 'birddog|pranchatoque|pranchatoque', 'martelo'] },
    { id: 'B12', nome: 'Pernas e polia', princ: ['legpress|hack|hack', 'remadaaberta|remadaaberta|remada'], comp: ['puxadasupinada', 'afundo|passada|passada', 'facepull', 'roscapolia'] }
  ]
};

(() => {
  const acha = (L, re) => L.find(x => re.test(x)), nomes = ['Glúteo e posterior com barra', 'Quadril nas máquinas', 'Quadril com halteres', 'Terra em destaque', 'Quadril, um lado por vez', 'Glúteo em destaque', 'Hip thrust em destaque', 'Posterior em destaque', 'Terra sumô e ponte', 'Terra com kettlebell', 'Glúteo e um lado por vez', 'Terra e ponte'],
    nomesJ = ['Agachamento e afundo', 'Pernas nas máquinas', 'Pernas com halteres', 'Agachamento em destaque', 'Pernas, uma de cada vez', 'Quadríceps e glúteo', 'Agachamento e leg press', 'Controle no agachamento', 'Agachamento sumô', 'Agachamento frontal', 'Agachamento com halteres', 'Leg press e afundo'];
  SELECOES.AQ = SELECOES.A.map((a, i) => ({ id: 'AQ' + (i + 1), nome: nomes[i], princ: [acha(a.princ, /^hipthrust|^ponte/), acha(a.princ, /^terra|^pullthrough/)].sort((x, y) => a.princ.indexOf(x) - a.princ.indexOf(y)), comp: a.comp }));
  SELECOES.BJ = SELECOES.B.map((b, i) => ({ id: 'BJ' + (i + 1), nome: nomesJ[i], princ: [acha(b.princ, /agach|legpress|boxsquat/), acha(b.comp, /^stepup|^afundo|^passada|^bulgaro/) || 'afundo|afundohalter|passada'], comp: b.comp }));
  const noms = { A: ['Base com barra', 'Máquinas e polias', 'Halteres', 'Peito inclinado', 'Base com halteres', 'Ombro em destaque', 'Peito em destaque', 'Empurrada mista', 'Inclinado e Arnold', 'Halteres e pegada neutra', 'Inclinado com barra', 'Barra livre'], B: SELECOES.B.map(b => b.nome.replace('Pernas em destaque', 'Polias').replace('Uma perna de cada vez', 'Um braço de cada vez').replace('Agachamento sumô', 'Um braço na polia').replace('Agachamento frontal', 'Remada com apoio').replace('Halteres e fita', 'Remada na fita').replace('Pernas e polia', 'Pegada aberta')) };
  SELECOES.AP = SELECOES.A.map((a, i) => ({ id: 'AP' + (i + 1), nome: noms.A[i], princ: [acha(a.princ, /^supino/) || acha(a.comp, /^supino/), acha(a.princ.concat(a.comp), /^desenv/) || 'desenvsentado|desenvolvimento|arnold'], comp: a.comp }));
  SELECOES.BP = SELECOES.B.map((b, i) => ({ id: 'BP' + (i + 1), nome: noms.B[i], princ: [acha(b.princ, /^remada/), acha(b.comp, /^puxada|^pulldown/) || 'puxadaneutra'], comp: b.comp }));
  // Para quem treina 2 vezes e prefere separar: um dia de superior completo e um de inferior completo
  SELECOES.AS = SELECOES.AP.map((a, i) => ({ id: 'AS' + (i + 1), nome: 'Peito e costas ' + (i + 1), princ: [a.princ[0], SELECOES.BP[i].princ[0]], comp: SELECOES.BP[i].comp.concat(a.comp) }));
  SELECOES.BI = SELECOES.BJ.map((b, i) => ({ id: 'BI' + (i + 1), nome: 'Pernas e glúteos ' + (i + 1), princ: [b.princ[0]].concat(SELECOES.AQ[i].princ), comp: b.comp.concat(SELECOES.A[i].comp) }));
})();

/* Métodos. org: retas | pares | triset | circuito | contraste.
   base/comp: [séries, repetições, descanso]. notaBase/notaComp: instrução que muda o estímulo.
   Regra de segurança: rest-pause e drop-set só nos complementares, nunca nos 5 exercícios base (técnica cai com a fadiga). */
const METODOS = {
  BAS: { nome: 'Séries retas', niv: [0], org: 'retas', base: ['3', '12 a 15', '60 s'], comp: ['2', '12 a 15', '45 s'], como: 'Mesma carga em todas as séries. Termine cada uma com 3 repetições sobrando. O objetivo é aprender o movimento.' },
  DUP: { nome: 'Dupla progressão', niv: [0, 1], org: 'retas', base: ['3|4', '10 a 12|6 a 10', '60 a 90 s|90 a 120 s'], comp: ['3', '10 a 12', '60 s'], como: 'Fique na mesma carga até completar o número maior de repetições em todas as séries. No treino seguinte, suba a carga e volte ao número menor.' },
  CAD: { nome: 'Cadência controlada', niv: [0, 1, 2], org: 'retas', base: ['3|4|4', '8 a 10|8|6 a 8', '75 s|90 s|90 s'], comp: ['3', '10', '60 s'], notaBase: 'Desça em 3 a 4 s, pausa de 1 s embaixo', notaComp: 'Desça em 3 s', como: 'A descida é lenta, em 3 a 4 segundos. A carga costuma ser menor que a de costume, e está certo.' },
  PAR: { nome: 'Duplas alternadas', niv: [0], org: 'pares', base: ['3', '12', '60 s ao fim da dupla'], comp: ['3', '12', '45 s ao fim da dupla'], como: 'Faça 1A, depois 1B, e só então descanse. Enquanto uma região trabalha, a outra recupera.' },
  CIR: { nome: 'Circuito de força', niv: [0], org: 'circuito', base: ['3', '12', '90 s ao fim da volta'], comp: ['3', '12', '90 s ao fim da volta'], como: 'Passe por todos os exercícios em sequência, sem pressa. Descanse ao fim da volta e repita.' },
  PIR: { nome: 'Pirâmide crescente', niv: [1, 2], org: 'retas', base: ['4|5', '12, 10, 8, 6|10, 8, 6, 5, 4', '90 a 120 s|120 s'], comp: ['3', '10 a 12', '60 s'], notaBase: 'Suba a carga a cada série', como: 'A carga sobe e as repetições caem a cada série. A última é a mais pesada, ainda com 1 a 2 repetições sobrando.' },
  PID: { nome: 'Pirâmide decrescente', niv: [1, 2], org: 'retas', base: ['3|4', '6, 8, 10|4, 6, 8, 10', '120 s'], comp: ['3', '10 a 12', '60 s'], notaBase: 'Aqueça bem com 2 séries leves. Reduza a carga a cada série', como: 'Depois do aquecimento, a primeira série é a mais pesada. Tire cerca de 10% da carga a cada série e faça mais repetições.' },
  BIS: { nome: 'Biset', niv: [1, 2], org: 'pares', base: ['4', '8 a 10|6 a 8', '90 s ao fim do biset'], comp: ['3', '10 a 12', '60 s ao fim do biset'], como: 'Dois exercícios seguidos, sem descanso entre eles. Descanse só depois do segundo.' },
  TRI: { nome: 'Triset nos complementares', niv: [1, 2], org: 'triset', base: ['4', '6 a 8|5 a 6', '120 s'], comp: ['3', '12', '75 s ao fim do triset'], como: 'Exercícios base um de cada vez. No final, três complementares seguidos, sem descanso entre eles.' },
  CTR: { nome: 'Contraste força e potência', niv: [1, 2], org: 'contraste', base: ['4', '5|4', '20 s antes do 1B e 120 s depois'], comp: ['3', '8 a 10', '60 s'], pot: ['4', '5'], como: 'Uma série pesada do exercício base seguida de um movimento rápido parecido. No rápido, vale a velocidade e não o cansaço.' },
  RPC: { nome: 'Rest-pause nos complementares', niv: [1, 2], org: 'retas', base: ['4', '6 a 8|5 a 6', '120 s'], comp: ['2', '10 + 3 a 4 + 3 a 4', '90 s'], notaComp: 'Pausa de 15 s entre os trechos, sem trocar a carga', como: 'Nos complementares, faça a série, respire 15 segundos, faça mais algumas, respire de novo e termine. Tudo isso conta como uma série.' },
  OND: { nome: 'Ondas', niv: [2], org: 'retas', nBase: 1, base: ['6', '7, 5, 3, 7, 5, 3', '120 s'], comp: ['3', '8 a 10', '60 s'], notaBase: 'Suba a carga dentro da onda; a 2ª onda começa um pouco acima da 1ª', como: 'No primeiro exercício, duas ondas de três séries. A segunda onda usa um pouco mais de carga que a primeira.' },
  CLU: { nome: 'Cluster', niv: [2], org: 'retas', nBase: 2, base: ['4', '2 + 2 + 2', '150 s'], comp: ['3', '8 a 10', '60 s'], notaBase: 'Descanse 20 s entre cada dupla de repetições', como: 'A série é quebrada em pequenos trechos com 20 segundos de pausa. Assim você mantém a técnica com carga mais alta.' },
  DRP: { nome: 'Drop-set nos complementares', niv: [2], org: 'retas', base: ['4', '6', '120 s'], comp: ['3', '10 a 12', '75 s'], notaComp: 'Só na última série: ao terminar, reduza 20 a 30% da carga e siga até sobrar 1 repetição', como: 'Exercícios base como sempre. Nos complementares, a última série tem uma redução de carga sem descanso.' },
  /* Ampliação de 29/12/2026: só nas séries novas (motor 2) */
  SOB: { nome: 'Subindo a carga', niv: [0], org: 'retas', base: ['3', '15, 12, 10', '60 a 75 s'], comp: ['2', '12 a 15', '45 s'], notaBase: 'Suba um pouco a carga a cada série', como: 'A primeira série é leve e serve para acertar o movimento. Nas duas seguintes, aumente um pouco a carga e faça menos repetições.' },
  PAU: { nome: 'Pausa no ponto difícil', niv: [0, 1, 2], org: 'retas', base: ['3|4|4', '10|8|6 a 8', '75 s|90 s|90 s'], comp: ['2|3|3', '12', '60 s'], notaBase: 'Pare 2 s no ponto mais difícil, sem relaxar', como: 'Em cada repetição, pare 2 segundos no ponto mais difícil e só então volte. Use uma carga menor que a de costume.' },
  TOP: { nome: 'Uma forte e as outras mais leves', niv: [1, 2], org: 'retas', nBase: 2, base: ['4', '6, 10, 10, 10|5, 8, 8, 8', '120 s'], comp: ['3', '10 a 12', '60 s'], notaBase: 'Aqueça com 2 séries leves. Depois da 1ª, tire 15 a 20% da carga', como: 'Depois do aquecimento, uma série pesada com técnica perfeita. Nas seguintes, tire parte da carga e faça mais repetições.' },
  MEI: { nome: 'Uma e meia nos complementares', niv: [1, 2], org: 'retas', base: ['4', '8 a 10|6 a 8', '90 a 120 s'], comp: ['3', '8', '60 s'], notaComp: 'Cada repetição é uma inteira mais uma pela metade, na parte mais alongada', como: 'Exercícios base como sempre. Nos complementares, faça uma repetição inteira e emende meia, no trecho em que o músculo está mais alongado. As duas juntas contam como uma.' },
  VEL: { nome: 'Subida rápida, descida lenta', niv: [0, 1, 2], org: 'retas', base: ['3', '8 a 10', '90 s'], comp: ['2', '10 a 12', '60 s'], notaBase: 'Carga moderada. Suba rápido, desça em 3 s', como: 'Nos exercícios base, use uma carga moderada: suba o mais rápido que conseguir com controle e desça em 3 segundos. Pare a série quando a velocidade cair. É o que ajuda a levantar da cadeira, subir escada e reagir a um tropeço.' },
  CI2: { nome: 'Circuito com carga', niv: [1, 2], org: 'circuito', base: ['4', '10|8 a 10', '90 s ao fim da volta'], comp: ['4', '10 a 12', '90 s ao fim da volta'], como: 'Passe por todos os exercícios em sequência, com carga de verdade e sem correr. Descanse ao fim da volta e repita.' }
};
/* Ordem do motor 2. Cada aluno começa de um ponto diferente; iniciante começa sempre entre os três primeiros. */
const ORDEM_CURTO2 = [['BAS', 'PAR', 'PAU', 'CIR'], ['BIS', 'TRI', 'CI2', 'RPC'], ['BIS', 'DRP', 'CI2', 'TRI', 'MEI', 'RPC']];
const ORDEM_METODOS2 = [
  { padrao: ['BAS', 'SOB', 'PAU', 'PAR', 'DUP', 'CAD', 'CIR'], gasto: ['PAR', 'BAS', 'SOB', 'CIR', 'PAU', 'DUP', 'CAD'] },
  { padrao: ['DUP', 'PIR', 'TOP', 'BIS', 'CTR', 'PAU', 'TRI', 'CAD', 'PID', 'MEI', 'RPC'], gasto: ['BIS', 'DUP', 'CI2', 'PIR', 'TRI', 'PAU', 'CTR', 'MEI', 'CAD', 'RPC', 'PID'] },
  { padrao: ['PIR', 'TOP', 'CTR', 'OND', 'BIS', 'PAU', 'CLU', 'MEI', 'PID', 'RPC', 'TRI', 'CAD', 'DRP'], gasto: ['BIS', 'PIR', 'CI2', 'CTR', 'TRI', 'TOP', 'OND', 'DRP', 'CAD', 'MEI', 'PID', 'RPC', 'CLU'] }
];
/* Pouco tempo ou pouca vontade de treinar: sessão curta com métodos mais densos, sempre dentro do nível */
const ORDEM_CURTO = [['BAS', 'PAR', 'CIR'], ['BIS', 'TRI', 'RPC'], ['BIS', 'DRP', 'TRI', 'RPC']];
const ORDEM_METODOS = [
  { padrao: ['BAS', 'DUP', 'PAR', 'CAD', 'CIR'], gasto: ['BAS', 'PAR', 'DUP', 'CIR', 'CAD'] },
  { padrao: ['DUP', 'PIR', 'CTR', 'BIS', 'CAD', 'TRI', 'PID', 'RPC'], gasto: ['BIS', 'DUP', 'TRI', 'CTR', 'PIR', 'CAD', 'RPC', 'PID'] },
  { padrao: ['PIR', 'CTR', 'OND', 'BIS', 'CLU', 'RPC', 'PID', 'TRI', 'CAD', 'DRP'], gasto: ['BIS', 'PIR', 'CTR', 'TRI', 'OND', 'DRP', 'CAD', 'RPC', 'PID', 'CLU'] }
];

const PARTES = {
  mobA: [['gatocamelo', '6 lentos'], ['ombrotoalha', '10'], ['avancorot', '5 cada lado']],
  mobP: [['agachprofundo', '6, com 3 s embaixo'], ['pendulo', '10 cada perna'], ['avancorot', '5 cada lado']], ativP: [['ponte', '2×12'], ['birddog', '2×6 cada lado']], calmaP: [['alongquadril', '30 s cada lado'], ['alongposterior', '30 s cada lado'], ['respiracao', '1 min']],
  mobB: [['gatocamelo', '6 lentos'], ['agachprofundo', '6, com 3 s embaixo'], ['pendulo', '10 cada perna']],
  mobC: [['avancorot', '5 cada lado'], ['agachprofundo', '6, com 3 s embaixo'], ['pendulo', '10 cada perna']],
  ativA: [['ponte', '2×12'], ['prancha', '2×20 s|2×30 s|2×40 s']],
  ativB: [['ybrucos', '2×10'], ['deadbug', '2×6 cada lado']],
  ativC: [['ponte', '2×12'], ['birddog', '2×6 cada lado']],
  calmaA: [['alongpeitoral', '30 s cada lado'], ['alongquadril', '30 s cada lado'], ['respiracao', '1 min']],
  calmaB: [['alongquadril', '30 s cada lado'], ['alongposterior', '30 s cada lado'], ['respiracao', '1 min']],
  calmaC: [['alongposterior', '30 s cada lado'], ['alongpeitoral', '30 s cada lado'], ['respiracao', '1 min']]
};
const TEMPO_FINAL_GASTO = '8 a 10 min|10 a 12 min|12 a 15 min';     // emagrecer ou fôlego, com 1 hora ou mais: mais minutos de cardio contam para os 150 a 300 da semana (OMS, 2020)
const TEMPO_FINAL = '6 a 8 min|8 a 10 min|8 a 12 min';     // metabólico final por nível (Sistema Orla)

/* Metabólico final dos blocos A e B. leve = serve para quem precisa de intensidade baixa. */
const FINAIS = [
  { id: 'F1', tipo: 'Contínuo', leve: 1, niv: 0, nome: 'Ritmo de conversa', formato: 'Ritmo constante, em que dá para falar frases inteiras.', itens: [['esteira', 'até fechar o tempo']] },
  { id: 'F2', tipo: 'HIIT', niv: 0, nome: '30 por 30 na bike', formato: '30 s forte, 30 s leve, até fechar o tempo.', itens: [['bike', '30 s forte / 30 s leve']] },
  { id: 'F3', tipo: 'EMOM', niv: 0, nome: 'Minuto a minuto', formato: 'No início de cada minuto faça as repetições e descanse o resto. Alterne os dois exercícios.', itens: [['agachlivre', '10|12|15'], ['escalador', '8 cada perna|12 cada perna|15 cada perna']] },
  { id: 'F4', tipo: 'AMRAP', niv: 0, nome: 'Voltas no tempo', formato: 'O máximo de voltas que você consegue com boa técnica, em ritmo que dá para manter.', itens: [['agachlivre', '10'], ['flexaoinclinada', '8'], ['ponte', '12']] },
  { id: 'F5', tipo: 'HIIT', niv: 0, nome: '20 por 40 no remo', formato: '20 s forte, 40 s leve, até fechar o tempo.', itens: [['remoergo', '20 s forte / 40 s leve']] },
  { id: 'F6', tipo: 'EMOM', niv: 1, nome: 'Swing no minuto', formato: 'No início de cada minuto faça as repetições e descanse o resto.', itens: [['kbswing', '12|12|15']] },
  { id: 'F7', tipo: 'Tabata', niv: 1, nome: 'Tabata duplo', formato: '8 tiros de 20 s forte por 10 s de pausa em um aparelho. Descanse 1 min e repita no outro.', itens: [['bike', '8 × 20 s / 10 s'], ['remoergo', '8 × 20 s / 10 s']] },
  { id: 'F8', tipo: 'AMRAP', niv: 1, nome: 'Voltas com carga', formato: 'O máximo de voltas com boa técnica até fechar o tempo.', itens: [['kbswing', '10|10|12'], ['agachamento', '8|8|10'], ['fazendeiro', '30 m']] },
  { id: 'F9', tipo: 'HIIT', niv: 0, nome: 'Escada forte e leve', formato: '40 s firme, 20 s leve, até fechar o tempo.', itens: [['escada', '40 s firme / 20 s leve']] },
  { id: 'F10', tipo: 'Escada de repetições', niv: 1, nome: 'Subindo de 2 em 2', formato: '2 repetições de cada, depois 4, 6, 8, 10… até fechar o tempo.', itens: [['burpee', '2, 4, 6…'], ['agachlivre', '2, 4, 6…']] },
  { id: 'F11', tipo: 'HIIT', niv: 0, nome: 'Corda naval', formato: '20 s de ondas, 40 s de pausa. Iniciante pode fazer 15 s por 45 s.', itens: [['cordanaval', '15 s / 45 s|20 s / 40 s|30 s / 30 s']] },
  { id: 'F12', tipo: 'EMOM', niv: 1, nome: 'Três minutos, três tarefas', formato: 'Minuto 1, minuto 2, minuto 3, e recomeça. Descanse o que sobrar de cada minuto.', itens: [['remoergo', '30 s forte'], ['burpee', '6|8|10'], ['slam', '10|12|15']] },
  { id: 'F13', tipo: 'Pirâmide de tempo', niv: 0, nome: 'Pirâmide na esteira ou elíptico', formato: 'Forte por 20, 30, 40, 30 e 20 s, sempre com o mesmo tempo leve depois. Repita até fechar o tempo.', itens: [['eliptico', '20-30-40-30-20 s']] },
  { id: 'F14', tipo: 'Contínuo', leve: 1, niv: 0, nome: 'Bike moderada', formato: 'Ritmo constante e confortável, sem perder o fôlego.', itens: [['bike', 'até fechar o tempo']] },
  { id: 'F15', tipo: 'Contínuo', leve: 1, niv: 0, nome: 'Elíptico constante', formato: 'Ritmo constante, em que dá para falar frases inteiras.', itens: [['eliptico', 'até fechar o tempo']] },
  { id: 'F16', tipo: 'Circuito leve', leve: 1, niv: 0, nome: 'Sem aparelho, leve', formato: 'Uma volta atrás da outra, sem pressa e sem perder o fôlego, até fechar o tempo.', itens: [['agachlivre', '10'], ['ponte', '12'], ['birddog', '6 cada lado']] },
  { id: 'F17', tipo: 'Intervalado', niv: 0, nome: '40 por 20 sem aparelho', formato: '40 s de exercício, 20 s de pausa. Alterne os exercícios até fechar o tempo.', itens: [['agachlivre', '40 s'], ['escalador', '40 s'], ['ponte', '40 s']] },
  { id: 'F18', tipo: 'HIIT', niv: 1, nome: 'Tiros na esteira', formato: '30 s forte, 60 s caminhando, até fechar o tempo.', itens: [['corrida', '30 s forte / 60 s caminhando']] },
  { id: 'F19', tipo: 'Intervalado', niv: 1, nome: 'Corda de pular', formato: '20 s pulando, 40 s de pausa, até fechar o tempo. Se a corda travar, continue o tempo com passos no lugar.', itens: [['corda', '20 s / 40 s|30 s / 30 s|40 s / 20 s']] }
];

/* Aparelho ou material que o exercício pede, conforme a pergunta da avaliação. O swing fica fora do automático em todos os níveis:
   só entra quando a direção escolhe, para aluno avançado (regra do Pedro, 28/12/2026). */
const PEDE = { esteira: ['esteira'], corrida: ['esteira'], bike: ['bike', 'spin'], eliptico: ['eliptico'], remoergo: ['remo'], escada: ['escada'], corda: ['corda'], cordanaval: ['cordanaval'], slam: ['bola'], arremessopeito: ['bola'], saltocaixa: ['caixa'] };
const CARDIO_PADRAO = ['esteira', 'bike'];     // quem ainda não respondeu: conta só com o que quase toda academia tem

/* Bloco C: parte principal metabólica. dur em minutos por nível. */
const MODELOS_C = [
  { id: 'C1', tipo: 'Contínuo', leve: 1, niv: 0, nome: 'Base aeróbica', dur: '18|25|30', formato: 'Ritmo constante. Dá para conversar em frases inteiras.', itens: [['bike', '18 min|25 min|30 min']] },
  { id: 'C2', tipo: 'Contínuo', leve: 1, niv: 0, nome: 'Três aparelhos', dur: '18|24|30', formato: 'Troque de aparelho sem parar. Ritmo moderado, conversa em frases curtas.', itens: [['esteira', '6 min|8 min|10 min'], ['bike', '6 min|8 min|10 min'], ['eliptico', '6 min|8 min|10 min']] },
  { id: 'C3', tipo: 'HIIT', niv: 0, nome: 'HIIT 1 por 2', dur: '18|21|24', formato: '1 min forte por 2 min leve.', itens: [['bike', '6 tiros|7 tiros|8 tiros']] },
  { id: 'C4', tipo: 'HIIT', niv: 0, nome: 'HIIT 30 por 30', dur: '15|20|24', formato: 'Blocos de 5 min (30 s forte, 30 s leve) com 2 min bem leves entre eles.', itens: [['remoergo', '2 blocos|3 blocos|3 blocos + 3 min']] },
  { id: 'C5', tipo: 'EMOM', niv: 0, nome: 'EMOM de quatro', dur: '16|20|24', formato: 'Um exercício por minuto, na ordem. Descanse o que sobrar do minuto.', itens: [['agachamento', '10|12|15'], ['flexaoinclinada', '8|10|12'], ['remadauni', '8 cada|10 cada|12 cada'], ['bike', '30 s forte|35 s forte|40 s forte']] },
  { id: 'C6', tipo: 'AMRAP', niv: 0, nome: 'AMRAP de corpo inteiro', dur: '15|18|20', formato: 'O máximo de voltas no tempo, com técnica e em ritmo que dá para manter.', itens: [['agachlivre', '12'], ['remadahalter', '10'], ['escalador', '10 cada perna'], ['ponte', '15']] },
  { id: 'C7', tipo: 'Circuito', niv: 0, nome: 'Circuito 40 por 20', dur: '15|20|25', formato: '40 s de exercício, 20 s de troca. 3 voltas (iniciante), 4 (intermediário) ou 5 (avançado).', itens: [['stepup', '40 s'], ['supinochao', '40 s'], ['terrahalter', '40 s'], ['remadamaq', '40 s'], ['bike', '40 s']] },
  { id: 'C8', tipo: 'Fartlek', niv: 0, nome: 'Ritmo variado', dur: '18|24|30', formato: 'Alterne 2 min moderados e 1 min leve, sem parar.', itens: [['corrida', '6 vezes|8 vezes|10 vezes']] },
  { id: 'C9', tipo: 'Pirâmide de tempo', niv: 0, nome: 'Pirâmide 1-2-3-2-1', dur: '18|18|27', formato: 'Minutos em ritmo firme: 1, 2, 3, 2 e 1. Descanse leve pelo mesmo tempo depois de cada um.', itens: [['eliptico', '1 pirâmide|1 pirâmide mais firme|1 pirâmide e meia']] },
  { id: 'C10', tipo: 'Tabata', niv: 1, nome: 'Quatro tabatas', dur: '20', formato: 'Cada exercício: 8 × 20 s forte por 10 s de pausa. 1 min de descanso entre os exercícios.', itens: [['bike', '4 min'], ['agachlivre', '4 min'], ['remoergo', '4 min'], ['escalador', '4 min']] },
  { id: 'C11', tipo: 'EMOM', niv: 1, nome: 'EMOM força e fôlego', dur: '20|20|24', formato: 'Minutos ímpares: primeiro exercício. Minutos pares: segundo exercício.', itens: [['kbswing', '12|15|18'], ['burpee', '6|8|10']] },
  { id: 'C12', tipo: 'E2MOM', niv: 1, nome: 'A cada 2 minutos', dur: '20|20|24', formato: 'A cada 2 minutos faça a sequência toda e descanse o que sobrar.', itens: [['remoergo', '150 m|200 m|250 m'], ['slam', '8|10|12'], ['agachamento', '8|10|10']] },
  { id: 'C13', tipo: 'AMRAP', niv: 1, nome: 'Três AMRAPs de 5', dur: '19', formato: 'Três blocos de 5 min com 2 min de descanso. Em cada bloco, o máximo de voltas.', itens: [['kbswing', '10|10|12'], ['flexao', '6|8|10'], ['agachlivre', '12|15|15']] },
  { id: 'C14', tipo: 'Por tempo', niv: 1, nome: '21-15-9', dur: '15', formato: '21 repetições de cada, depois 15, depois 9. Anote o tempo e compare na próxima vez.', itens: [['agachamento', '21-15-9'], ['remadahalter', '21-15-9'], ['burpee', '15-9-6|21-15-9|21-15-9']] },
  { id: 'C15', tipo: 'Escada de repetições', niv: 1, nome: 'Escada de 1 a 10', dur: '18', formato: '1 repetição de cada, depois 2, 3… até 10. Descanse quando precisar.', itens: [['burpee', '1 a 10'], ['kbswing', '1 a 10'], ['agachlivre', '1 a 10']] },
  { id: 'C16', tipo: 'HIIT', niv: 1, nome: '30-20-10', dur: '20|20|24', formato: '30 s leve, 20 s moderado, 10 s forte, 5 vezes seguidas. Descanse 2 min e repita o bloco.', itens: [['bike', '3 blocos|3 blocos|4 blocos']] },
  { id: 'C17', tipo: 'HIIT', niv: 1, nome: 'Tiros de 3 minutos', dur: '24|24|30', formato: '3 min forte (frases curtas, só) por 3 min leve.', itens: [['corrida', '4 tiros|4 tiros|5 tiros']] },
  { id: 'C18', tipo: 'Limiar', niv: 1, nome: 'Ritmo firme', dur: '22|22|26', formato: 'Blocos em ritmo firme e constante, com 2 min leves entre eles.', itens: [['remoergo', '2 × 10 min|2 × 10 min|2 × 12 min']] },
  { id: 'C19', tipo: 'Chipper', niv: 1, nome: 'Lista única', dur: '20', formato: 'Uma volta só. Termine tudo de um exercício antes de passar ao próximo.', itens: [['remoergo', '500 m'], ['agachamento', '30'], ['fazendeiro', '60 m'], ['slam', '30'], ['bike', '3 min forte']] },
  { id: 'C20', tipo: 'HIIT', niv: 2, nome: 'Tiros curtos máximos', dur: '20', formato: '20 s máximo por 2 min bem leve. Aqueça 5 min antes.', itens: [['bike', '8 tiros']] },
  { id: 'C21', tipo: 'EMOM', niv: 2, nome: 'EMOM crescente', dur: '20', formato: 'Comece com 5 repetições e some 1 a cada minuto. Quando não couber no minuto, volte a 5.', itens: [['kbswing', '5, 6, 7…'], ['burpee', '3, 4, 5…']] },
  { id: 'C22', tipo: 'Circuito', niv: 1, nome: 'Estações com carga', dur: '20|20|25', formato: '45 s de trabalho, 15 s de troca. 4 voltas (intermediário) ou 5 (avançado).', itens: [['fazendeiro', '45 s'], ['stepuphalter', '45 s'], ['cordanaval', '45 s'], ['remadaapoiada', '45 s'], ['escalador', '45 s']] },
  { id: 'C23', tipo: 'Por tempo', niv: 2, nome: 'Cinco voltas', dur: '22', formato: '5 voltas no menor tempo com boa técnica. Anote e compare na próxima vez.', itens: [['corrida', '400 m'], ['kbswing', '15'], ['flexao', '12'], ['agachlivre', '20']] },
  { id: 'C24', tipo: 'Circuito', niv: 0, nome: 'Circuito sem impacto', dur: '15|20|20', formato: '30 s de exercício, 30 s de pausa. 3 voltas (iniciante) ou 4.', itens: [['boxsquat', '30 s'], ['remadabaixa', '30 s'], ['ponte', '30 s'], ['supinomaq', '30 s'], ['eliptico', '30 s']] }
];

/* Contraste: o movimento rápido precisa parecer com o exercício pesado */
const POTENCIA = { supino: ['arremessopeito'], ombro: ['arremessopeito'], hip: ['kbswing', 'saltocaixa'], terra: ['kbswing', 'saltocaixa'], agach: ['saltocaixa', 'agachsalto'], uni: ['agachsalto', 'saltocaixa'], remada: ['slam'] };
const ALVO_MIN = { 30: 20, 45: 31, 60: 43, 75: 58 };     // minutos disponíveis para a parte principal, conforme o tempo do aluno

/* ---------- Volume ----------
   COTA: o que completa a parte principal depois dos exercícios base, por ordem de prioridade (referência do Pedro, 23/12/2026).
   Empurrada + quadril: terra, stiff e flexora; dois supinos; desenvolvimento, elevação lateral e frontal. O hip thrust é base e sempre entra.
   Puxada + joelho: três remadas e uma puxada alta; agachamento, afundo, leg press e subida no banco.
   Cada item é uma lista de tentativas: expressão sobre o id ou '@grupo'. */
const COTA = {
  A: ['press', 'desenv', 'lateral', 'mesa', 'frontal', 'stiff', 'triceps', 'core'],
  B: ['remada', 'afundo', 'leg', 'vert', 'remada', 'subida', 'biceps', 'post', 'core'],
  AP: ['press', 'lateral', 'peito', 'frontal', 'triceps', 'triceps', 'core'],
  BP: ['remada', 'vert', 'remada', 'post', 'biceps', 'biceps', 'core'],
  AQ: ['mesa', 'stiff', 'leg', 'abdutor', 'subida', 'pant', 'core'],
  BJ: ['leg', 'mesa', 'extensora', 'subida', 'abdutor', 'pant', 'core']
};
/* Motor 2: no dia só de superior, um exercício de braço em vez de dois. Quem quer mais braço escolhe o foco na avaliação (pedido do Pedro, 29/12/2026). */
const COTA2 = { ...COTA, AP: ['press', 'lateral', 'peito', 'triceps', 'facepull', 'core', 'frontal', 'core'], BP: ['remada', 'vert', 'post', 'biceps', 'core', 'remada', 'core'],
  AS: ['vert', 'desenv', 'lateral', 'post', 'press', 'biceps', 'triceps', 'remada', 'core'], BI: ['mesa', 'afundo', 'abdutor', 'leg', 'subida', 'pant', 'core'] };
/* O que sai da fila quando o aluno prefere treinar menos uma região. Os exercícios base continuam. */
const MENOS = { bracos: ['biceps', 'triceps'], ombros: ['lateral', 'frontal', 'post'], peito: ['peito'], pernas: ['extensora', 'leg', 'subida'] };
const MENOS_M = { bracos: ['biceps', 'triceps'], ombros: ['ombros'], peito: ['peito'], pernas: ['quadriceps', 'posterior'] };
/* Série do ombro, para quem marcou dor ou rigidez no ombro sem sinal de alerta. Repete nos dois treinos de força da semana.
   Exercício ativo como primeira conduta: diretriz JOSPT 2025 (manguito rotador). Alongamento conforme a irritabilidade: diretriz JOSPT 2013 (capsulite). Exercícios e doses são proposta a validar. */
const SERIE_OMBRO = {
  mob: [['gatocamelo', '6 lentos'], ['ombrotoalha', '10, até onde não dói'], ['rotbastao', '8, segurando 5 s']], ativ: [['wallslide', '2×10'], ['serratil', '2×12']],
  dose: { scaption: '10 a 12', rotpolia: '12 a 15 cada lado', rotext: '15 cada lado', facepull: '12 a 15', crucifixoinv: '12 a 15', landmine: '8 a 10 cada lado' },
  A: ['landmine', 'scaption', 'rotpolia', 'facepull', 'mesa', 'stiff', 'triceps', 'core'], AP: ['landmine', 'scaption', 'rotpolia', 'facepull', 'triceps', 'triceps', 'core'],
  B: ['scaption', 'rotpolia', 'facepull', 'afundo', 'vert', 'leg', 'remada', 'subida', 'biceps'], BP: ['scaption', 'rotpolia', 'facepull', 'remada', 'vert', 'biceps', 'core']
};
const VAGAS = {
  senta: [/^boxsquat/, /^stepup$/], carrega: [/^fazendeiro/, /^malauni/],
  landmine: [/^landmine/], scaption: [/^scaption/], rotpolia: [/^rotpolia/, /^rotext/], facepull: [/^facepull/, /^crucifixoinv/],
  press: [/^supino(maq|barra|inclinado)?$/, '@supino', '@peito'], peito: ['@peito', '@supino'], desenv: [/^desenv|^arnold/], lateral: [/^lateral/], frontal: [/^frontal/],
  mesa: [/^mesaflexora|^flexora/, '@gluteo'], stiff: [/^terraromeno|^terraunihalter|^pullthrough/, '@terra'], triceps: ['@triceps'], core: ['@core'],
  remada: ['@remada'], vert: ['@vert'], agach: ['@agach'], leg: [/^legpress|^hack/, '@agach'], afundo: [/^afundo|^passada|^bulgaro/], subida: [/^stepup/], extensora: [/^extensora/, '@uni'], post: ['@post'], biceps: ['@biceps'], pant: ['@pant'], abdutor: [/^abducao|^coice|^abdutora|^passoelastico/]
};
/* Exercícios na parte principal por tempo disponível e nível [iniciante, intermediário, avançado]: máximo e mínimo */
const MAX_EX = { 30: [5, 5, 5], 45: [7, 7, 7], 60: [8, 9, 9], 75: [9, 10, 11] };
const MIN_EX = { 30: [4, 4, 4], 45: [6, 6, 6], 60: [7, 8, 8], 75: [8, 9, 9] };
/* Foco escolhido na avaliação: um exercício a mais na frente da fila de cada bloco e meta maior para o músculo */
const FOCO = { gluteos: { BI: 'abdutor', A: 'abdutor', B: 'abdutor', AQ: 'abdutor', BJ: 'abdutor', m: ['gluteos'] }, pernas: { BI: 'extensora', A: 'mesa', B: 'extensora', AQ: 'mesa', BJ: 'extensora', m: ['quadriceps', 'posterior'] }, peito: { AS: 'peito', A: 'peito', AP: 'peito', m: ['peito'] }, costas: { AS: 'remada', B: 'vert', BP: 'vert', m: ['costas'] }, ombros: { AS: 'lateral', A: 'lateral', B: 'post', AP: 'lateral', BP: 'post', m: ['ombros'] }, bracos: { AS: 'triceps', A: 'triceps', B: 'biceps', AP: 'triceps', BP: 'biceps', m: ['triceps', 'biceps'] } };

/* ---------- Preventivos por queixa ----------
   Complemento leve antes da parte principal. Não é tratamento: dor forte, recente ou piorando não recebe estes exercícios e para na direção.
   Pontos de partida, a validar pelo profissional: ombro, diretriz JOSPT 2025 de tendinopatia do manguito rotador; cotovelo, diretriz JOSPT 2022 de dor lateral;
   joelho, diretriz JOSPT 2019 de dor patelofemoral (força de quadril e joelho). As demais regiões são proposta sem diretriz conferida. */
const PREVENTIVOS = {
  ombro: [['rotext', '2×12 a 15 cada lado'], ['facepull', '2×12 leve'], ['ybrucos', '2×8 a 10']],
  cotovelo: [['punhoext', '3×12 a 15 cada lado'], ['punhoflex', '2×12 a 15 cada lado'], ['pronosup', '2×10 cada lado']],
  punho: [['punhoext', '2×12 a 15 cada lado'], ['punhoflex', '2×12 a 15 cada lado']],
  lombar: [['birddog', '2×6 a 8 cada lado'], ['deadbug', '2×6 a 8 cada lado'], ['pranchalateral', '2×15 a 20 s cada lado']],
  joelho: [['abducaosolo', '2×12 a 15 cada lado'], ['ponte', '2×12 a 15']],
  quadril: [['ponte', '2×12 a 15'], ['abducaosolo', '2×12 cada lado']],
  cervical: [['retracao', '2×8, segurando 3 a 5 s'], ['ybrucos', '2×8 a 10']],
  tornozelo: [['equilibrio', '2×30 s cada lado'], ['panturrilha', '2×12 no chão, sem dor']]
};
/* Meta de séries por músculo na semana [iniciante, intermediário, avançado]. Exercício direto conta 1 por série; indireto, 0,5.
   Proposta a validar. Direção geral (mais séries semanais, mais hipertrofia): Schoenfeld, Ogborn e Krieger, J Sports Sci 2017; pelo menos 10 séries por músculo na semana para hipertrofia: ACSM, Med Sci Sports Exerc 2026. */
const META_SEMANA = { geral: [4, 6, 8], forca: [6, 10, 10], foco: 3, bracos: .75 };
/* Teto de séries por músculo na semana [iniciante, intermediário, avançado]; o músculo em foco ganha um pouco mais. Proposta a validar. Base: 12 a 20 séries semanais em homens jovens treinados (Baz-Valle e col., J Hum Kinet 2022). */
const TETO_SEMANA = { n: [16, 20, 20], foco: 4 };
const MUSCULOS = { peito: 'Peito', ombros: 'Ombros', triceps: 'Tríceps', costas: 'Costas', biceps: 'Bíceps', gluteos: 'Glúteos', posterior: 'Posterior de coxa', quadriceps: 'Quadríceps' };
const CONTA = { supino: { peito: 1, triceps: .5, ombros: .5 }, peito: { peito: 1 }, ombro: { ombros: 1, triceps: .5 }, triceps: { triceps: 1 }, hip: { gluteos: 1 }, terra: { posterior: 1, gluteos: .5 }, agach: { quadriceps: 1, gluteos: .5 }, uni: { quadriceps: 1, gluteos: .5 }, gluteo: { gluteos: 1 }, remada: { costas: 1, biceps: .5 }, vert: { costas: 1, biceps: .5 }, post: { ombros: 1 }, biceps: { biceps: 1 } };
const CONTA_ID = { flexora: { posterior: 1 }, mesaflexora: { posterior: 1 }, extensora: { quadriceps: 1 }, lateral: { ombros: 1 }, lateralpolia: { ombros: 1 }, frontal: { ombros: 1 }, frontalpolia: { ombros: 1 }, scaption: { ombros: 1 }, rotpolia: { ombros: .5 }, rotext: { ombros: .5 }, landmine: { ombros: 1, peito: .5, triceps: .5 } };
const contaDe = id => CONTA_ID[id] || CONTA[EX[id].g] || {};

/* Progressão dentro do mês (vale para qualquer método) */
const SEMANAS = [
  ['Semana 1', 'Ache as cargas. Termine as séries com 3 a 4 repetições sobrando.'],
  ['Semana 2', 'Mesmas cargas ou um pouco mais. 2 a 3 repetições sobrando.'],
  ['Semana 3', 'Tente subir a carga em pelo menos dois exercícios base.'],
  ['Semana 4 em diante', 'Consolide a carga nova com boa técnica. Depois vem a nova série.']
];
