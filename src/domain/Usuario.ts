// Perfis do app como classes. `Usuario` é ABSTRATA; `Visitante`, `Aluno` e `Professor`
// HERDAM dela e respondem cada um do seu jeito (POLIMORFISMO).

export type Role = "visitante" | "aluno" | "professor";

export type Session = {
  role: Role;
  name: string;
  username?: string;
  projectId?: string; // usado quando role === "aluno"
};

export abstract class Usuario {
  readonly nome: string;

  constructor(nome: string) {
    this.nome = nome;
  }

  abstract get rotaInicial(): string;

  /** Pode criar, editar, excluir e avaliar projetos? Só o professor muda isso. */
  podeGerenciar(): boolean {
    return false;
  }

  /** Id do projeto do próprio usuário, se houver. */
  get projetoId(): string | null {
    return null;
  }

  /** Cria o objeto certo a partir da sessão salva. */
  static daSessao(sessao: Session | null): Usuario {
    if (sessao?.role === "professor") return new Professor(sessao.name);
    if (sessao?.role === "aluno") return new Aluno(sessao.name, sessao.projectId ?? null);
    return new Visitante();
  }
}

export class Visitante extends Usuario {
  constructor() {
    super("Visitante");
  }

  get rotaInicial() {
    return "/";
  }
}

export class Aluno extends Usuario {
  private readonly idProjeto: string | null;

  constructor(nome: string, idProjeto: string | null) {
    super(nome);
    this.idProjeto = idProjeto;
  }

  get rotaInicial() {
    return "/aluno";
  }

  get projetoId() {
    return this.idProjeto;
  }
}

export class Professor extends Usuario {
  get rotaInicial() {
    return "/avaliador";
  }

  podeGerenciar() {
    return true;
  }
}
