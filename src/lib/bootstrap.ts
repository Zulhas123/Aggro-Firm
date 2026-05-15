import { ensureSeedData } from "@/lib/seed";

let bootstrapped = false;

export async function bootstrap() {
  if (bootstrapped) return;
  await ensureSeedData();
  bootstrapped = true;
}

