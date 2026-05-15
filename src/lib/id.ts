import { randomUUID } from "crypto";

export function newId(prefix: string) {
  return `${prefix}_${randomUUID()}`;
}

