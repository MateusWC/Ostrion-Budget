import { describe, expect, it } from "vitest";
import {
  formatCurrency,
  formatDocument,
  formatPhone,
  onlyDigits,
  validateDocument,
} from "./format";

describe("onlyDigits", () => {
  it("remove qualquer caractere nao numerico", () => {
    expect(onlyDigits("(11) 98765-4321")).toBe("11987654321");
    expect(onlyDigits("12.345.678/0001-99")).toBe("12345678000199");
    expect(onlyDigits("abc")).toBe("");
  });
});

describe("formatDocument", () => {
  it("formata CPF parcial durante a digitacao", () => {
    expect(formatDocument("123")).toBe("123");
    expect(formatDocument("123456")).toBe("123.456");
    expect(formatDocument("123456789")).toBe("123.456.789");
  });

  it("formata CPF completo", () => {
    expect(formatDocument("12345678901")).toBe("123.456.789-01");
  });

  it("formata CNPJ completo", () => {
    expect(formatDocument("12345678000199")).toBe("12.345.678/0001-99");
  });

  it("ignora caracteres nao numericos e o excesso de digitos", () => {
    expect(formatDocument("123.456.789-01")).toBe("123.456.789-01");
    expect(formatDocument("123456789012345")).toBe("12.345.678/9012-34");
  });
});

describe("formatPhone", () => {
  it("formata telefone parcial", () => {
    expect(formatPhone("11")).toBe("11");
    expect(formatPhone("119")).toBe("(11) 9");
    expect(formatPhone("1198765")).toBe("(11) 98765");
  });

  it("formata telefone com 11 digitos", () => {
    expect(formatPhone("11987654321")).toBe("(11) 98765-4321");
  });

  it("limita a 11 digitos", () => {
    expect(formatPhone("119876543219999")).toBe("(11) 98765-4321");
  });
});

describe("validateDocument", () => {
  it("aceita documento vazio (opcional)", () => {
    expect(validateDocument("")).toBeNull();
    expect(validateDocument("   ")).toBeNull();
  });

  it("aceita CPF com 11 digitos", () => {
    expect(validateDocument("123.456.789-01")).toBeNull();
  });

  it("aceita CNPJ com 14 digitos", () => {
    expect(validateDocument("12.345.678/0001-99")).toBeNull();
  });

  it("rejeita tamanhos invalidos", () => {
    expect(validateDocument("1234567890")).toContain("CPF");
    expect(validateDocument("1234567890123")).toContain("CPF");
  });
});

describe("formatCurrency", () => {
  it("formata em reais", () => {
    expect(formatCurrency(1234.5).replace(/\u00a0/g, " ")).toBe("R$ 1.234,50");
    expect(formatCurrency(0).replace(/\u00a0/g, " ")).toBe("R$ 0,00");
  });
});
