// Confere se a rua informada existe.
//
//  1. ViaCEP (https://viacep.com.br): o CEP existe? Se o CEP for de uma rua, ela vem pronta.
//  2. Cidades com CEP único (caso de Muzambinho) não trazem a rua. Aí ela é procurada no
//     OpenStreetMap (serviço Nominatim).

import { ErroValidacao, LIMITES, ValidadorTexto } from "./validadores.ts";

export type Endereco = { cep: string; rua: string; cidade: string; uf: string };

/** Função de busca na internet. Nos testes é trocada por uma falsa. */
export type Buscador = (url: string) => Promise<unknown>;

const buscarNaInternet: Buscador = async (url) => {
  const resposta = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!resposta.ok) throw new Error(`Serviço respondeu ${resposta.status}`);
  return resposta.json();
};

/** Deixa o nome comparável: sem acento, minúsculo e sem o tipo (rua, avenida...). */
function normalizarRua(rua: string): string {
  return rua
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(rua|r\.|avenida|av\.|av|travessa|praca|alameda|estrada|rodovia)\s+/, "");
}

/** "Doutor Américo Luz" pode ser digitado só como "Américo Luz". */
function semTitulo(nome: string): string {
  return nome.replace(/^((doutor|dr\.?|professor|prof\.?|coronel|cel\.?|padre|dom|senador|governador|presidente|capitao|major)\s+)+/, "");
}

/** Só vale o nome completo: um pedaço, como "Doutor", não identifica rua nenhuma. */
function mesmaRua(digitada: string, oficial: string): boolean {
  const a = normalizarRua(digitada);
  const b = normalizarRua(oficial);
  return a === b || a === semTitulo(b);
}

export class VerificadorEndereco {
  private readonly buscar: Buscador;

  constructor(buscar: Buscador = buscarNaInternet) {
    this.buscar = buscar;
  }

  async verificar(cepDigitado: string, ruaDigitada: string): Promise<Endereco> {
    const cep = cepDigitado.trim().replace("-", "");
    if (!/^\d{8}$/.test(cep)) throw new ErroValidacao("CEP: informe 8 dígitos, ex.: 37890-000.");

    const dados = (await this.consultar(`https://viacep.com.br/ws/${cep}/json/`)) as {
      erro?: unknown;
      logradouro?: string;
      localidade?: string;
      uf?: string;
    };
    if (dados.erro || !dados.localidade || !dados.uf) throw new ErroValidacao("CEP: não encontrado.");

    const digitada = new ValidadorTexto("Rua", LIMITES.rua).converter(ruaDigitada);
    const rua = dados.logradouro
      ? this.conferirComCep(digitada, dados.logradouro)
      : await this.procurarNoMapa(digitada, dados.localidade, dados.uf);

    return { cep: `${cep.slice(0, 5)}-${cep.slice(5)}`, rua, cidade: dados.localidade, uf: dados.uf };
  }

  private conferirComCep(digitada: string, oficial: string): string {
    if (normalizarRua(digitada) !== normalizarRua(oficial)) {
      throw new ErroValidacao(`Rua: este CEP é de "${oficial}".`);
    }
    return oficial;
  }

  private async procurarNoMapa(digitada: string, cidade: string, uf: string): Promise<string> {
    const procurada = normalizarRua(digitada);
    const parametros = new URLSearchParams({
      q: `${procurada}, ${cidade}, ${uf}, Brasil`,
      format: "jsonv2",
      addressdetails: "1",
      limit: "10",
    });
    const lista = (await this.consultar(
      `https://nominatim.openstreetmap.org/search?${parametros}`
    )) as { address?: { road?: string; city?: string; town?: string; village?: string; municipality?: string } }[];

    const mesmaCidade = cidade.toLowerCase();
    const achada = lista.find(({ address }) => {
      const local = address?.city ?? address?.town ?? address?.village ?? address?.municipality;
      return (
        local?.toLowerCase() === mesmaCidade &&
        address?.road !== undefined &&
        mesmaRua(digitada, address.road)
      );
    });
    if (!achada) throw new ErroValidacao(`Rua: "${digitada}" não foi encontrada em ${cidade}/${uf}.`);
    return achada.address!.road!;
  }

  private async consultar(url: string): Promise<unknown> {
    try {
      return await this.buscar(url);
    } catch {
      throw new ErroValidacao("Não foi possível verificar o endereço agora. Confira a internet e tente de novo.");
    }
  }
}
