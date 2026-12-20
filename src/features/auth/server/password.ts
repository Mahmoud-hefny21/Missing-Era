import { hash } from "@node-rs/argon2";
export function hashPassword(value: string) {
  return hash(value, {
    algorithm: 2, // Argon2id in @node-rs/argon2
    memoryCost: 19456,
    timeCost: 3,
    parallelism: 1,
  });
}