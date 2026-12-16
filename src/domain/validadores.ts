// Validação e padronização das variáveis de entrada.
//
// Orientação a objetos: `Validador` é uma classe ABSTRATA; cada tipo de dado
// HERDA dela e implementa `converter()` do seu jeito (POLIMORFISMO).

/** Limites de tamanho de cada campo. Os mesmos valores estão em `firestore.rules`. */
export const LIMITES = {
  codigo: { min: 4, max: 4 },
  titulo: { min: 5, max: 100 },
  resumo: { min: 10, max: 150 },
  descricao: { min: 20, max: 600 },
  nomePessoa: { min: 3, max: 60 },
  integrantes: { min: 1, max: 5 },
  local: { min: 3, max: 40 },
  usuario: { min: 3, max: 40 },
  rua: { min: 3, max: 100 },
  feedback: { min: 10, max: 600 },
  nota: { min: 0, max: 10 },
} as const;

export type Faixa = { min: number; max: number };

/** Erro de validação: a mensagem pode ser mostrada direto ao usuário. */
export class ErroValidacao extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "ErroValidacao";
  }
}

/** Classe base de todos os validadores. */
export abstract class Validador<T> {
  protected readonly campo: string;

  constructor(campo: string) {
    this.campo = campo;
  }

  /** Padroniza o valor digitado e devolve o resultado, ou lança `ErroValidacao`. */
  abstract converter(entrada: string): T;

  protected erro(mensagem: string): ErroValidacao {
    return new ErroValidacao(`${this.campo}: ${mensagem}`);
  }
}

/** Texto: tira espaços sobrando e confere o tamanho e, se informado, o formato. */
export class ValidadorTexto extends Validador<string> {
  private readonly faixa: Faixa;

  constructor(campo: string, faixa: Faixa) {
    super(campo);
    this.faixa = faixa;
  }

  /** Padronização aplicada antes de conferir. As subclasses podem trocar. */
  protected padronizar(entrada: string): string {
    return entrada
      .replace(/\r\n?/g, "\n")
      .replace(/[^\S\n]+/g, " ") // espaços repetidos, mantendo as quebras de linha
      .replace(/ ?\n ?/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  converter(entrada: string): string {
    const texto = this.padronizar(entrada);
    const { min, max } = this.faixa;
    if (texto.length < min) throw this.erro(`mínimo de ${min} caracteres.`);
    if (texto.length > max) throw this.erro(`máximo de ${max} caracteres.`);
    return texto;
  }
}

/** Nome de pessoa: só letras, espaços, ponto, apóstrofo e hífen. Exige nome e sobrenome. */
export class ValidadorNome extends ValidadorTexto {
  constructor(campo: string) {
    super(campo, LIMITES.nomePessoa);
  }

  converter(entrada: string): string {
    const nome = super.converter(entrada);
    if (!/^[\p{L} .'ªº-]+$/u.test(nome)) throw this.erro(`"${nome}" tem caracteres inválidos.`);
    if (!nome.includes(" ")) throw this.erro(`informe nome e sobrenome ("${nome}").`);
    return nome;
  }
}

/** Código do estande, sempre no formato A-01. Aceita "a1", "A 1" e "a-01". */
export class ValidadorCodigo extends ValidadorTexto {
  constructor() {
    super("Código do estande", LIMITES.codigo);
  }

  protected padronizar(entrada: string): string {
    const texto = entrada.toUpperCase().replace(/\s+/g, "");
    const partes = texto.match(/^([A-Z])-?(\d{1,2})$/);
    return partes ? `${partes[1]}-${partes[2].padStart(2, "0")}` : texto;
  }

  converter(entrada: string): string {
    const codigo = this.padronizar(entrada);
    if (!/^[A-Z]-\d{2}$/.test(codigo)) throw this.erro("use uma letra e um número, ex.: A-07.");
    return codigo;
  }
}

/** Usuário do aluno: minúsculo, no formato nome.sobrenome. Vazio é permitido (campo opcional). */
export class ValidadorUsuario extends Validador<string> {
  constructor() {
    super("Usuário do aluno");
  }

  converter(entrada: string): string {
    const usuario = entrada.trim().toLowerCase();
    if (usuario === "") return "";
    if (usuario.length > LIMITES.usuario.max || !/^[a-z]+(\.[a-z]+)+$/.test(usuario)) {
      throw this.erro("use o formato nome.sobrenome, sem acentos.");
    }
    return usuario;
  }
}

/** Nota: número de 0 a 10 com no máximo uma casa decimal. Aceita "8,5" e "8.5". */
export class ValidadorNota extends Validador<number> {
  constructor() {
    super("Nota");
  }

  converter(entrada: string): number {
    const texto = entrada.trim().replace(",", ".");
    if (!/^\d{1,2}(\.\d)?$/.test(texto)) {
      throw this.erro("use um número com no máximo uma casa decimal, ex.: 8,5.");
    }
    const nota = Number(texto);
    if (nota > LIMITES.nota.max) throw this.erro(`deve ficar entre 0 e ${LIMITES.nota.max}.`);
    return nota;
  }
}

/**
 * CPF: confere os 11 dígitos e os dois dígitos verificadores.
 *
 * Isso prova que o número é BEM FORMADO, não que ele está registrado na Receita Federal
 * (essa consulta exige um serviço pago, como o Serpro).
 */
export class ValidadorCPF extends Validador<string> {
  constructor() {
    super("CPF");
  }

  converter(entrada: string): string {
    const texto = entrada.trim();
    if (!/^(\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/.test(texto)) {
      throw this.erro("informe os 11 dígitos, ex.: 000.000.000-00.");
    }
    const cpf = texto.replace(/\D/g, "");
    const repetido = /^(\d)\1{10}$/.test(cpf);
    if (repetido || this.digito(cpf, 9) !== Number(cpf[9]) || this.digito(cpf, 10) !== Number(cpf[10])) {
      throw this.erro("número inválido (dígitos verificadores não conferem).");
    }
    return cpf;
  }

  /** Calcula o dígito verificador a partir dos `quantidade` primeiros números. */
  private digito(cpf: string, quantidade: number): number {
    let soma = 0;
    for (let i = 0; i < quantidade; i++) soma += Number(cpf[i]) * (quantidade + 1 - i);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  }

  /** Versão que vai para o banco: o CPF completo nunca é gravado. */
  static mascarar(cpf: string): string {
    return `***.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-**`;
  }
}
