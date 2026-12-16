import type { Avaliacao } from "./Avaliacao.ts";
import type { Endereco } from "./Endereco.ts";
import {
  ErroValidacao,
  LIMITES,
  ValidadorCodigo,
  ValidadorCPF,
  ValidadorNome,
  ValidadorTexto,
  ValidadorUsuario,
} from "./validadores.ts";

export const AREAS = ["Exatas", "Biológicas", "Agrárias", "Humanas", "Tecnologia"] as const;
export type Area = (typeof AREAS)[number];

/** Formato do documento no Firestore, mais o `id`. */
export type DadosProjeto = {
  id: string;
  code: string; // código do estande, ex: "A-08"
  title: string;
  summary: string;
  description: string;
  area: Area;
  group: string[];
  advisor: string;
  location: string; // pavilhão / bloco
  image: string;
  score: number | null;
  feedback: string | null;
  studentUsername: string; // dono do projeto, p/ tela do aluno
  // Campos de segurança. Opcionais porque projetos antigos não têm.
  responsavelCpf?: string; // mascarado, ex: "***.982.247-**"
  cep?: string;
  rua?: string;
  cidade?: string;
  uf?: string;
};

/** Textos vindos do formulário, ainda sem validação. `group` tem um nome por linha. */
export type EntradaProjeto = {
  code: string;
  title: string;
  summary: string;
  description: string;
  area: string;
  group: string;
  advisor: string;
  location: string;
  studentUsername: string;
  cpf: string;
};

export class Projeto {
  private readonly dados: DadosProjeto;

  private constructor(dados: DadosProjeto) {
    this.dados = dados;
  }

  /** Recria o objeto a partir do banco, preenchendo campos ausentes. */
  static doBanco(id: string, d: Partial<DadosProjeto>): Projeto {
    return new Projeto({
      ...d,
      id,
      code: d.code ?? "",
      title: d.title ?? "",
      summary: d.summary ?? "",
      description: d.description ?? "",
      area: d.area ?? "Exatas",
      group: d.group ?? [],
      advisor: d.advisor ?? "",
      location: d.location ?? "",
      image: d.image ?? "",
      score: typeof d.score === "number" ? d.score : null,
      feedback: d.feedback ?? null,
      studentUsername: d.studentUsername ?? "",
    });
  }

  /**
   * Cria um projeto (ou a nova versão de um existente) a partir do formulário.
   * Só devolve um `Projeto` se TODAS as variáveis passarem na validação.
   *
   * Na edição, CPF em branco e endereço ausente mantêm o que já estava salvo.
   */
  static deFormulario(entrada: EntradaProjeto, endereco: Endereco | null, atual?: Projeto): Projeto {
    if (!AREAS.includes(entrada.area as Area)) throw new ErroValidacao("Área: opção inválida.");

    const nomes = entrada.group.split("\n").filter((linha) => linha.trim() !== "");
    const { min, max } = LIMITES.integrantes;
    if (nomes.length < min || nomes.length > max) {
      throw new ErroValidacao(`Integrantes: informe de ${min} a ${max} nomes, um por linha.`);
    }
    const group = nomes.map((n) => new ValidadorNome("Integrantes").converter(n));
    if (new Set(group.map((n) => n.toLowerCase())).size !== group.length) {
      throw new ErroValidacao("Integrantes: há nome repetido.");
    }

    const cpf = entrada.cpf.trim();
    const responsavelCpf = cpf
      ? ValidadorCPF.mascarar(new ValidadorCPF().converter(cpf))
      : atual?.responsavelCpf;
    if (!atual && !responsavelCpf) throw new ErroValidacao("CPF: informe o CPF do aluno responsável.");
    if (!atual && !endereco) throw new ErroValidacao("Endereço: informe CEP e rua.");

    const title = new ValidadorTexto("Título", LIMITES.titulo).converter(entrada.title);
    return new Projeto({
      ...atual?.dados,
      ...endereco,
      ...(responsavelCpf && { responsavelCpf }),
      id: atual?.id ?? "",
      code: new ValidadorCodigo().converter(entrada.code),
      title,
      summary: new ValidadorTexto("Resumo", LIMITES.resumo).converter(entrada.summary),
      description: new ValidadorTexto("Descrição", LIMITES.descricao).converter(entrada.description),
      area: entrada.area as Area,
      group,
      advisor: new ValidadorNome("Orientador(a)").converter(entrada.advisor),
      location: new ValidadorTexto("Localização", LIMITES.local).converter(entrada.location),
      studentUsername: new ValidadorUsuario().converter(entrada.studentUsername),
      image: atual?.image ?? title,
      score: atual?.score ?? null,
      feedback: atual?.feedback ?? null,
    });
  }

  get id() { return this.dados.id; }
  get code() { return this.dados.code; }
  get title() { return this.dados.title; }
  get summary() { return this.dados.summary; }
  get description() { return this.dados.description; }
  get area() { return this.dados.area; }
  get group() { return [...this.dados.group]; }
  get advisor() { return this.dados.advisor; }
  get location() { return this.dados.location; }
  get image() { return this.dados.image; }
  get score() { return this.dados.score; }
  get feedback() { return this.dados.feedback; }
  get studentUsername() { return this.dados.studentUsername; }
  get responsavelCpf() { return this.dados.responsavelCpf; }
  get cep() { return this.dados.cep; }
  get rua() { return this.dados.rua; }
  get cidade() { return this.dados.cidade; }
  get uf() { return this.dados.uf; }

  get avaliado(): boolean {
    return this.dados.score !== null;
  }

  /** Devolve uma cópia do projeto com a avaliação aplicada. */
  avaliar(avaliacao: Avaliacao): Projeto {
    return new Projeto({ ...this.dados, score: avaliacao.nota, feedback: avaliacao.feedback });
  }

  /** Objeto simples para gravar no Firestore (sem o id, que é o nome do documento). */
  paraBanco(): Omit<DadosProjeto, "id"> {
    const copia: Partial<DadosProjeto> = { ...this.dados, group: this.group };
    delete copia.id;
    return copia as Omit<DadosProjeto, "id">;
  }

  /** Os `quantidade` projetos avaliados com maior nota. */
  static podio(projetos: Projeto[], quantidade = 3): Projeto[] {
    return projetos
      .filter((p) => p.avaliado)
      .sort((a, b) => b.score! - a.score!)
      .slice(0, quantidade);
  }
}
