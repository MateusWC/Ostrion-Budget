import { MercadoPagoConfig } from "mercadopago";

let mpClient: MercadoPagoConfig | null = null;

export function getMercadoPago(): MercadoPagoConfig {
  if (!mpClient) {
    mpClient = new MercadoPagoConfig({
      accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN!,
    });
  }
  return mpClient;
}
