// Camada de acesso ao banco (Cloud Firestore) — aqui ficam as 4 operações do CRUD.
//
//   C reate  -> repositorioProjetos.criar()
//   R ead    -> repositorioProjetos.ouvirTodos() / ouvirUm()   (tempo real)
//   U pdate  -> repositorioProjetos.atualizar() / salvarAvaliacao()
//   D elete  -> repositorioProjetos.excluir()
//
// As telas só conhecem a classe abstrata `RepositorioProjetos` (ABSTRAÇÃO): para trocar
// o Firestore por outro banco, basta criar outra subclasse.
//
// Só entram no banco objetos `Projeto` e `Avaliacao`, que já nascem validados.

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  where,
  addDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { getDb } from "./firebase";
import { seedProjects } from "./mockData";
import { Projeto } from "@/domain/Projeto";
import type { Avaliacao } from "@/domain/Avaliacao";
import { ErroValidacao } from "@/domain/validadores";

export abstract class RepositorioProjetos {
  abstract ouvirTodos(aoMudar: (p: Projeto[]) => void, aoErrar: (e: Error) => void): () => void;
  abstract ouvirUm(id: string, aoMudar: (p: Projeto | null) => void, aoErrar: (e: Error) => void): () => void;
  abstract criar(projeto: Projeto): Promise<string>;
  abstract atualizar(projeto: Projeto): Promise<void>;
  abstract salvarAvaliacao(id: string, avaliacao: Avaliacao): Promise<void>;
  abstract excluir(id: string): Promise<void>;
  abstract carregarExemplos(): Promise<void>;
}

export class RepositorioFirestore extends RepositorioProjetos {
  private static readonly COLECAO = "projetos";

  private get colecao() {
    return collection(getDb(), RepositorioFirestore.COLECAO);
  }

  private documento(id: string) {
    return doc(getDb(), RepositorioFirestore.COLECAO, id);
  }

  /** READ — escuta TODOS os projetos em tempo real (ordenados pelo código do estande). */
  ouvirTodos(aoMudar: (p: Projeto[]) => void, aoErrar: (e: Error) => void): Unsubscribe {
    return onSnapshot(
      query(this.colecao, orderBy("code")),
      (snap) => aoMudar(snap.docs.map((d) => Projeto.doBanco(d.id, d.data()))),
      aoErrar
    );
  }

  /** READ — escuta UM projeto em tempo real. Devolve `null` se o documento não existir. */
  ouvirUm(id: string, aoMudar: (p: Projeto | null) => void, aoErrar: (e: Error) => void): Unsubscribe {
    return onSnapshot(
      this.documento(id),
      (snap) => aoMudar(snap.exists() ? Projeto.doBanco(snap.id, snap.data()) : null),
      aoErrar
    );
  }

  /** CREATE — cria um projeto novo e devolve o id criado. */
  async criar(projeto: Projeto): Promise<string> {
    await this.exigirCodigoLivre(projeto.code);
    const ref = await addDoc(this.colecao, projeto.paraBanco());
    return ref.id;
  }

  /** UPDATE — altera o cadastro. Nota e feedback ficam de fora: pertencem à avaliação. */
  async atualizar(projeto: Projeto): Promise<void> {
    await this.exigirCodigoLivre(projeto.code, projeto.id);
    const cadastro: Partial<ReturnType<Projeto["paraBanco"]>> = projeto.paraBanco();
    delete cadastro.score;
    delete cadastro.feedback;
    await updateDoc(this.documento(projeto.id), cadastro);
  }

  /** UPDATE — grava a nota e o feedback dados pelo professor avaliador. */
  async salvarAvaliacao(id: string, avaliacao: Avaliacao): Promise<void> {
    await updateDoc(this.documento(id), { score: avaliacao.nota, feedback: avaliacao.feedback });
  }

  /** DELETE — remove o projeto do banco. */
  async excluir(id: string): Promise<void> {
    await deleteDoc(this.documento(id));
  }

  /**
   * Popula o banco com os projetos de exemplo, usando ids fixos (p1, p2...)
   * para que os alunos fictícios do login continuem vinculados ao projeto certo.
   */
  async carregarExemplos(): Promise<void> {
    const lote = writeBatch(getDb());
    for (const { id, ...dados } of seedProjects) {
      lote.set(this.documento(id), dados);
    }
    await lote.commit();
  }

  /** Dois projetos não podem usar o mesmo estande. */
  private async exigirCodigoLivre(codigo: string, idAtual?: string): Promise<void> {
    const snap = await getDocs(query(this.colecao, where("code", "==", codigo)));
    if (snap.docs.some((d) => d.id !== idAtual)) {
      throw new ErroValidacao(`Código do estande: ${codigo} já está em uso.`);
    }
  }
}

export const repositorioProjetos: RepositorioProjetos = new RepositorioFirestore();
