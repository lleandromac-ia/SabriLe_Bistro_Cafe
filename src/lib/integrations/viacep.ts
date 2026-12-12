/**
 * Integração futura com ViaCEP.
 *
 * Quando for implementada, esta função buscará rua, bairro, cidade e UF
 * a partir do CEP informado no checkout e preencherá os campos opcionais
 * da tabela `orders` (street, neighborhood, city, state).
 */
export async function fetchAddressByCep(cep: string): Promise<{
  street: string;
  neighborhood: string;
  city: string;
  state: string;
} | null> {
  // Exemplo futuro:
  void cep;
  // const normalized = onlyDigits(cep);
  // const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
  // const data = await res.json();
  // if (data.erro) return null;
  // return {
  //   street: data.logradouro,
  //   neighborhood: data.bairro,
  //   city: data.localidade,
  //   state: data.uf,
  // };
  return null;
}