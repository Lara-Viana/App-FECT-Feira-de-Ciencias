// Testes das classes de domínio. Rodar com: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { ErroValidacao, ValidadorCodigo, ValidadorCPF, ValidadorNota } from "../src/domain/validadores.ts";
import { Avaliacao } from "../src/domain/Avaliacao.ts";
import { Projeto, type EntradaProjeto } from "../src/domain/Projeto.ts";
import { VerificadorEndereco, type Buscador } from "../src/domain/Endereco.ts";
import { Usuario } from "../src/domain/Usuario.ts";
import { seedProjects } from "../src/lib/mockData.ts";

// CPF fictício, usado só em testes (dígitos verificadores corretos).
const CPF_TESTE = "529.982.247-25";

const entrada: EntradaProjeto = {
  code: "a7",
  title: "  Horta   automatizada  ",
  summary: "Irrigação controlada por sensores.",
  description: "Protótipo de horta que rega as plantas sozinha.",
  area: "Tecnologia",
  group: "Ana Souza\n\nBruno Lima",
  advisor: "Prof.ª Renata Costa",
  location: "Quadra 1",
  studentUsername: " Ana.Souza ",
  cpf: CPF_TESTE,
};
const endereco = { cep: "37890-000", rua: "Rua Tiradentes", cidade: "Muzambinho", uf: "MG" };

test("nota aceita vírgula e só vai de 0 a 10 com uma casa", () => {
  const v = new ValidadorNota();
  assert.equal(v.converter("8,5"), 8.5);
  assert.equal(v.converter(" 10 "), 10);
  assert.equal(v.converter("0"), 0);
  for (const ruim of ["", "-1", "10,1", "11", "8,55", "1e1", "oito"]) {
    assert.throws(() => v.converter(ruim), ErroValidacao, ruim);
  }
});

test("texto longo mantém os parágrafos", () => {
  const avaliacao = Avaliacao.criar("8", "  Muito   bom. \r\n\r\n\r\nMelhorar o banner.  ");
  assert.equal(avaliacao.feedback, "Muito bom.\n\nMelhorar o banner.");
});

test("CPF confere os dígitos verificadores", () => {
  const v = new ValidadorCPF();
  assert.equal(v.converter(CPF_TESTE), "52998224725");
  assert.equal(v.converter("52998224725"), "52998224725");
  for (const ruim of ["529.982.247-24", "111.111.111-11", "123", "abc52998224725"]) {
    assert.throws(() => v.converter(ruim), ErroValidacao, ruim);
  }
});

test("código do estande é padronizado", () => {
  const v = new ValidadorCodigo();
  for (const escrito of ["a7", "A 07", "a-7"]) assert.equal(v.converter(escrito), "A-07");
  assert.throws(() => v.converter("AA-1"), ErroValidacao);
});

test("projeto novo sai padronizado e sem o CPF completo", () => {
  const dados = Projeto.deFormulario(entrada, endereco).paraBanco();
  assert.equal(dados.code, "A-07");
  assert.equal(dados.title, "Horta automatizada");
  assert.deepEqual(dados.group, ["Ana Souza", "Bruno Lima"]);
  assert.equal(dados.studentUsername, "ana.souza");
  assert.equal(dados.responsavelCpf, "***.982.247-**");
  assert.equal(dados.score, null);
  assert.ok(!JSON.stringify(dados).includes("529"));
  assert.ok(!("id" in dados));
});

test("projeto recusa entradas inválidas", () => {
  const ruins: Partial<EntradaProjeto>[] = [
    { title: "x".repeat(101) },
    { summary: "curto" },
    { description: "x".repeat(601) },
    { area: "Mágica" },
    { group: "Ana" },
    { group: "Ana Souza\nana souza" },
    { group: Array(6).fill("Ana Souza").join("\n") },
    { advisor: "Robert'); 123" },
    { studentUsername: "Ana Souza" },
    { cpf: "" },
  ];
  for (const ruim of ruins) {
    assert.throws(() => Projeto.deFormulario({ ...entrada, ...ruim }, endereco), ErroValidacao, JSON.stringify(ruim));
  }
  assert.throws(() => Projeto.deFormulario(entrada, null), ErroValidacao);
});

test("edição mantém CPF, endereço e avaliação já salvos", () => {
  const avaliado = Projeto.deFormulario(entrada, endereco).avaliar(Avaliacao.criar("9,2", "Ótimo trabalho do grupo."));
  const editado = Projeto.deFormulario({ ...entrada, cpf: "", title: "Horta nova" }, null, avaliado);
  assert.equal(editado.responsavelCpf, "***.982.247-**");
  assert.equal(editado.rua, "Rua Tiradentes");
  assert.equal(editado.score, 9.2);
});

test("projeto antigo, sem CPF e endereço, ainda pode ser editado", () => {
  const antigo = Projeto.doBanco("p1", { code: "A-01", score: 8 });
  const editado = Projeto.deFormulario({ ...entrada, cpf: "" }, null, antigo);
  assert.equal(editado.id, "p1");
  assert.ok(!("responsavelCpf" in editado.paraBanco()));
});

test("pódio traz os três avaliados com maior nota", () => {
  const notas = [7, null, 9.5, 8, 9];
  const lista = notas.map((score, i) => Projeto.doBanco(`p${i}`, { score }));
  assert.deepEqual(Projeto.podio(lista).map((p) => p.score), [9.5, 9, 8]);
});

test("cada perfil responde do seu jeito", () => {
  const professor = Usuario.daSessao({ role: "professor", name: "Prof. Carlos" });
  const aluno = Usuario.daSessao({ role: "aluno", name: "Maria", projectId: "p1" });
  const visitante = Usuario.daSessao(null);
  assert.deepEqual([professor, aluno, visitante].map((u) => u.podeGerenciar()), [true, false, false]);
  assert.deepEqual([professor, aluno, visitante].map((u) => u.rotaInicial), ["/avaliador", "/aluno", "/"]);
  assert.equal(aluno.projetoId, "p1");
});

test("endereço: CEP inexistente e rua errada são recusados", async () => {
  const falso: Buscador = async (url) => {
    if (url.includes("99999999")) return { erro: "true" };
    if (url.includes("viacep")) return { logradouro: "", localidade: "Muzambinho", uf: "MG" };
    return url.includes("tiradentes") ? [{ address: { road: "Rua Tiradentes", town: "Muzambinho" } }] : [];
  };
  const v = new VerificadorEndereco(falso);
  assert.deepEqual(await v.verificar("37890000", "tiradentes"), endereco);
  const comTitulo = new VerificadorEndereco(async (url) =>
    url.includes("viacep")
      ? { logradouro: "", localidade: "Muzambinho", uf: "MG" }
      : [{ address: { road: "Avenida Doutor Américo Luz", town: "Muzambinho" } }]
  );
  assert.equal((await comTitulo.verificar("37890-000", "Americo Luz")).rua, "Avenida Doutor Américo Luz");
  for (const pedaco of ["Doutor", "Luz", "Doutor Américo"]) {
    await assert.rejects(comTitulo.verificar("37890-000", pedaco), /não foi encontrada/, pedaco);
  }
  await assert.rejects(v.verificar("99999-999", "Rua Tiradentes"), /CEP: não encontrado/);
  await assert.rejects(v.verificar("37890-000", "Rua Inventada"), /não foi encontrada/);
  const semInternet = new VerificadorEndereco(async () => { throw new Error("off"); });
  await assert.rejects(semInternet.verificar("37890-000", "Rua Tiradentes"), /Não foi possível verificar/);
});

test("os projetos de exemplo respeitam as mesmas regras", () => {
  for (const p of seedProjects) {
    const dados = Projeto.deFormulario(
      { ...p, group: p.group.join("\n"), cpf: "" },
      null,
      Projeto.doBanco(p.id, p)
    );
    if (p.feedback) Avaliacao.criar(String(p.score), p.feedback);
    assert.equal(dados.title, p.title);
  }
});
