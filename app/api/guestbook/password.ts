import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

function deriveKey(password: string, salt: string, length: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, length, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH).toString("hex");
  const key = await deriveKey(password, salt, KEY_LENGTH);
  return `scrypt$${salt}$${key.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (/^[a-f0-9]{64}$/.test(stored)) {
    const actual = createHash("sha256").update(password).digest();
    return timingSafeEqual(actual, Buffer.from(stored, "hex"));
  }
  const parts = stored.split("$");
  const [version, salt, hash] = parts;
  if (parts.length !== 3 || version !== "scrypt" || !/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{128}$/.test(hash)) return false;
  const actual = await deriveKey(password, salt, KEY_LENGTH);
  return timingSafeEqual(actual, Buffer.from(hash, "hex"));
}
