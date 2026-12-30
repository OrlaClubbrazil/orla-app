# Orla Club Brazil · app

Chamada dos professores e área do aluno (evolução nos exercícios base e bioimpedância).

- `index.html`: tela do app, publicada pelo GitHub Pages.
- `apps-script/`: código do Google Apps Script ligado à planilha "Chamada Orla" (conta orla.funcional). Os dados dos alunos ficam só na planilha, nunca neste repositório.

## consultoria/

App separado para alunos de consultoria em academia (`/orla-app/consultoria/`). Não usa a planilha nem o login do app do clube.

- `banco.js`: exercícios (com figuras, limitações e cuidados), seleções dos blocos A/B/C, métodos e modelos metabólicos. `BANCO_STATUS` = `proposta` até a validação técnica.
- `nucleo.js`: anamnese, motor que monta e troca a série, regras de acesso. Roda no Apps Script e na demonstração.
- `apps-script/Codigo.gs`: ligação com a planilha. No projeto Apps Script, colar também `banco.js` (Banco.gs), `nucleo.js` (Nucleo.gs) e `desafios.js` (Desafios.gs) e rodar `instalar`.
- `app.js`, `figuras.js`, `index.html`: tela. Com `API_URL` vazio, abre em demonstração com dados fictícios (`memoria.js`).
- Dor ou rigidez no ombro sem sinal de alerta aciona `SERIE_OMBRO` (mobilidade, ativação e força em 2 dias da semana). Dor forte não recebe exercícios preventivos e espera a direção.
- Fotos do treino: só o aluno e a direção veem. Imagens em pasta privada do Drive; a aba `Fotos` guarda a referência.
- Indicação: o link do aluno leva `?i=código`. O amigo conta quando o pagamento é confirmado; a cada 3 (ajustável), um mês grátis.
- Planos e Pix: código estático com valor, gerado no `nucleo.js`. Chave, titular e preços ficam na aba `Config` (nunca no repositório). Sem chave, os planos não aparecem. A direção confirma o pagamento pelo extrato. `lib/qrcode.js` é o qrcode-generator 1.4.4 (MIT).
- Desafios: catálogo e protocolos em `desafios.js` (no Apps Script, Desafios.gs, o último arquivo); tela em `desafios-tela.js`. Um por vez; a dose sai do teste de entrada; quem não completa repete a sessão. Condição de saúde, 65 anos ou mais ou dor na região esperam a direção; dor relatada pausa. `DESAFIOS_STATUS` = `validado` (Pedro, 24/12/2026). Ao publicar, rodar `instalar` (cria a aba `Desafios`).
- Motor 2 (29/12/2026): séries novas usam o repertório ampliado (`FICHA_NOVOS`), 12 seleções por bloco, métodos novos e as respostas de `PREFS` (divisão, regiões, material, variedade, exercícios a evitar). Séries sem `motor` no plano são do motor 1 e continuam idênticas ao aprovar respostas antigas. Terra romeno (`fora`) só aparece em séries antigas.
- Motor 3 (30/12/2026, versão 28): banco grande, `FICHA_M3` com 110 exercícios novos (258 no total) e 20 seleções por bloco. Só entra em séries novas; as dos motores 1 e 2 continuam idênticas. Cada ficha tem padrão, material, nível mínimo, regiões em que não entra e onde sentir; `lado` conta por lado, `acess` nunca vira exercício base, `DOSE_CORE` e `DOSE_FIXA` fixam repetições. Smith, bola e banco lombar só entram se a academia tiver (pergunta `pesos`). Fontes: Kassiano 2022 e Haugen 2023 (abaixo); Kinoshita e col., 2023, https://pmc.ncbi.nlm.nih.gov/articles/PMC10753835; Maeo e col., 2023, https://pubmed.ncbi.nlm.nih.gov/35819335/; Neto e col., 2020, https://pmc.ncbi.nlm.nih.gov/articles/PMC7039033; van Dyk e col., 2019, https://bjsm.bmj.com/content/53/21/1362.info. Níveis, regiões e doses são proposta a validar.
- Bases do motor 2: dividir ou não o treino, com volume igual, dá resultado parecido (Ramos-Campo e col., 2024, https://pubmed.ncbi.nlm.nih.gov/38595233/); peso livre e máquina também (Haugen e col., 2023, https://pmc.ncbi.nlm.nih.gov/articles/PMC10426227/); variar motiva mais (Baz-Valle e col., 2019, https://pmc.ncbi.nlm.nih.gov/articles/PMC6934277/), mas variar demais e ao acaso pode atrapalhar (Kassiano e col., 2022, https://pubmed.ncbi.nlm.nih.gov/35438660/).
- Resposta por resposta (30/12/2026): `contexto` transforma cada resposta em regra e `porQue` devolve `[resposta, efeito]` para a direção. A idade sozinha não limita: 60+ condicionado (nível intermediário ou mais, sem pausa, dor, lesão ou carga leve) treina como qualquer adulto do nível. As perguntas `carga` e `impacto` medem isso. 60+ ainda sem condicionamento usa `IDADE_60`: 2 a 3 séries, máquinas primeiro para iniciante e parte do trabalho com velocidade (NSCA, Fragala e col., 2019, https://pubmed.ncbi.nlm.nih.gov/31343601/; Balachandran e col., 2022, certeza baixa, https://pmc.ncbi.nlm.nih.gov/articles/PMC9096601/), equilíbrio e força funcional (OMS, 2020, https://pubmed.ncbi.nlm.nih.gov/33239019/). Pouco tempo: Iversen e col., 2021, https://d-nb.info/1250476097/34. Volta de pausa com menos volume: consenso CSCCa e NSCA, 2019. Tirar impacto e os limites exatos de idade são critério nosso, a validar.
- `gerarUnica` monta até 24 opções e fica com a menos parecida com o treino dos outros alunos; `conferirPlano` avisa a direção sobre treino repetido (80% ou mais), idade ignorada, dor, exercício evitado, aparelho que falta, dias, divisão e tempo.
- Ajuste de tempo (30/12/2026, versão 29): na ficha, "Ajustar o tempo do treino" encaixa a série atual nos minutos da pessoa (`planoNoTempo`, `dirTempo`). Nenhum exercício sai: separa as duplas marcadas, encurta a pausa (mínimo de 60 s nos exercícios grandes e 45 s nos demais) e, só se faltar, tira séries (mínimo de 2). Mostra a prévia antes e dá para desfazer. Fontes: Singer e col., Front Sports Act Living 2024; Iversen e col., Sports Med 2021.

- Testes: `node consultoria/testes/testar.js` ou, mais rápido, `sh consultoria/testes/paralelo.sh`.
- Ao publicar mudança: subir juntos `VERSAO` (app.js), `version.json` e os `?v=` do `index.html`.
