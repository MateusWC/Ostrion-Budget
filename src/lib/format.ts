/** Utilitarios de formatacao e validacao usados nos formularios. */

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

/** Formata CPF (ate 11 digitos) ou CNPJ (12 a 14 digitos) conforme a digitacao. */
export function formatDocument(value: string): string {
  const nums = onlyDigits(value);

  if (nums.length <= 11) {
    const c = nums.slice(0, 11);
    if (c.length <= 3) return c;
    if (c.length <= 6) return `${c.slice(0, 3)}.${c.slice(3)}`;
    if (c.length <= 9) return `${c.slice(0, 3)}.${c.slice(3, 6)}.${c.slice(6)}`;
    return `${c.slice(0, 3)}.${c.slice(3, 6)}.${c.slice(6, 9)}-${c.slice(9)}`;
  }

  const c = nums.slice(0, 14);
  if (c.length <= 2) return c;
  if (c.length <= 5) return `${c.slice(0, 2)}.${c.slice(2)}`;
  if (c.length <= 8) return `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5)}`;
  if (c.length <= 12) return `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5, 8)}/${c.slice(8)}`;
  return `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5, 8)}/${c.slice(8, 12)}-${c.slice(12)}`;
}

/** Formata telefone brasileiro com DDD, com ou sem o nono digito. */
export function formatPhone(value: string): string {
  const nums = onlyDigits(value).slice(0, 11);
  if (nums.length <= 2) return nums;
  if (nums.length <= 7) return `(${nums.slice(0, 2)}) ${nums.slice(2)}`;
  return `(${nums.slice(0, 2)}) ${nums.slice(2, 7)}-${nums.slice(7)}`;
}

/**
 * Valida CPF/CNPJ apenas pelo tamanho (11 ou 14 digitos).
 * Retorna uma mensagem de erro ou null quando valido/vazio.
 */
export function validateDocument(doc: string): string | null {
  const nums = onlyDigits(doc);
  if (!nums) return null;
  if (nums.length !== 11 && nums.length !== 14) {
    return "CPF deve ter 11 digitos e CNPJ 14 digitos.";
  }
  return null;
}

/** Formata um valor numerico como moeda brasileira. */
export function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
