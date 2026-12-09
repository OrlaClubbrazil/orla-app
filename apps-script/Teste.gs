/**
 * ALUNO DE TESTE · para conferir a área do aluno.
 * criarAlunoTeste: cria "Aluno Teste" (Manhã 6h) com avaliações e bioimpedância fictícias.
 * apagarAlunoTeste: remove o aluno de teste e tudo dele.
 */
const TESTE_ID = 'ATESTE';

function criarAlunoTeste() {
  apagarAlunoTeste();
  const t = turmas_()[0];
  aba_('Alunos').appendRow([TESTE_ID, 'Aluno Teste', '27900000001', t ? t.id : '', 'Sim', '2026-03-01', 'teste', '4321', 'Masculino', 'Intermediário']);
  [['2026-03-10', 60, 40, 55, 35, 90], ['2026-06-09', 66, 42, 60, 38, 100], ['2026-09-15', 70, 45, 58, 40, 110]]
    .forEach((r, i) => aba_('Avaliacoes').appendRow(['VTESTE' + i, r[0], TESTE_ID, r[1], r[2], r[3], r[4], r[5], 'dados fictícios', 'teste']));
  [['2026-03-10', 82.0, 24.5, 20.1, 58.2, 35.0, 54.0, 9, 1720], ['2026-06-09', 80.6, 23.1, 18.6, 58.6, 35.3, 54.6, 8, 1730], ['2026-09-15', 79.4, 21.8, 17.3, 59.1, 35.7, 55.1, 8, 1742]]
    .forEach((r, i) => aba_('Bio').appendRow(['BTESTE' + i, r[0], TESTE_ID].concat(r.slice(1), ['', 'teste'])));
  return 'Aluno Teste criado. Entre como aluno com WhatsApp (27) 90000-0001 e PIN 4321.';
}

function apagarAlunoTeste() {
  ['Alunos', 'Avaliacoes', 'Bio'].forEach(n => {
    const a = aba_(n);
    if (!a || a.getLastRow() < 2) return;
    const col = n === 'Alunos' ? 1 : 3;
    const v = a.getRange(2, col, a.getLastRow() - 1, 1).getDisplayValues();
    for (let i = v.length - 1; i >= 0; i--) if (v[i][0] === TESTE_ID) a.deleteRow(i + 2);
  });
  return 'Aluno Teste apagado.';
}
