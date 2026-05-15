import { promises as fs } from "fs";
import path from "path";
import type { DbShape } from "@/lib/types";

const dbFilePath = path.join(process.cwd(), "data", "db.json");

let writeChain: Promise<void> = Promise.resolve();

async function ensureDbFile() {
  await fs.mkdir(path.dirname(dbFilePath), { recursive: true });
  try {
    await fs.access(dbFilePath);
  } catch {
    const initial: DbShape = {
      users: [],
      animals: [],
      addresses: [],
      priceInquiries: [],
      orders: [],
      deliveries: [],
      invoices: []
    };
    await fs.writeFile(dbFilePath, JSON.stringify(initial, null, 2), "utf8");
  }
}

export async function readDb(): Promise<DbShape> {
  await ensureDbFile();
  const raw = await fs.readFile(dbFilePath, "utf8");
  return JSON.parse(raw) as DbShape;
}

export async function writeDb(mutator: (db: DbShape) => void | Promise<void>) {
  writeChain = writeChain.then(async () => {
    const db = await readDb();
    await mutator(db);
    await fs.writeFile(dbFilePath, JSON.stringify(db, null, 2), "utf8");
  });
  await writeChain;
}

