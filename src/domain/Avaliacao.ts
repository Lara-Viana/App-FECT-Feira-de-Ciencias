import { LIMITES, ValidadorNota, ValidadorTexto } from "./validadores.ts";

/**
 * Avaliação de um professor. O construtor é privado: só existe `Avaliacao` criada
 * por `Avaliacao.criar()`, ou seja, já validada (ENCAPSULAMENTO).
 */
export class Avaliacao {
  readonly nota: number;
  readonly feedback: string;

  private constructor(nota: number, feedback: string) {
    this.nota = nota;
    this.feedback = feedback;
  }

  static criar(nota: string, feedback: string): Avaliacao {
    return new Avaliacao(
      new ValidadorNota().converter(nota),
      new ValidadorTexto("Feedback", LIMITES.feedback).converter(feedback)
    );
  }
}
