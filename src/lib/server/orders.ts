import "server-only";
import { randomBytes } from "node:crypto";
import { describeConfig, type PrintConfig, type Quote } from "@/lib/pricing";
import { readOrderFile, writeOrderFile } from "./storage";

export type CheckoutProviderId = "stripe" | "shopify" | "demo";

export interface OrderItem {
  config: PrintConfig;
  quote: Quote;
  title: string;
  details: string;
}

export interface Order {
  id: string;
  createdAt: string;
  provider: CheckoutProviderId;
  status: "pending" | "paid";
  items: OrderItem[];
  subtotal: number;
  customerEmail?: string;
  amountPaid?: number;
  externalId?: string;
}

export function newOrderId() {
  // Readable and unguessable, e.g. CF-7K2M9QXA4T
  const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  const bytes = randomBytes(10);
  return "CF-" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export function buildItems(priced: { config: PrintConfig; quote: Quote }[]): OrderItem[] {
  return priced.map(({ config, quote }) => ({ config, quote, ...describeConfig(config) }));
}

export async function saveOrder(order: Order) {
  await writeOrderFile(order.id, order);
}

export async function getOrder(id: string) {
  return readOrderFile<Order>(id);
}

export async function markOrderPaid(id: string, patch: Pick<Order, "customerEmail" | "amountPaid" | "externalId">) {
  const order = await getOrder(id);
  if (!order) return null;
  const updated: Order = { ...order, ...patch, status: "paid" };
  await saveOrder(updated);
  return updated;
}
