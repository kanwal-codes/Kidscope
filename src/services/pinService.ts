import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { isFirebaseConfigured } from '../config/firebase';

const PIN_HASH_KEY = 'kidscope_parent_pin_hash';
const PIN_SALT_KEY = 'kidscope_parent_pin_salt';
const DEMO_PIN = '1234';

async function hashPin(pin: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);
}

async function getOrCreateSalt(): Promise<string> {
  const existing = await SecureStore.getItemAsync(PIN_SALT_KEY);
  if (existing) return existing;
  const salt = Crypto.randomUUID();
  await SecureStore.setItemAsync(PIN_SALT_KEY, salt);
  return salt;
}

export async function getStoredPinHash(): Promise<string | null> {
  return SecureStore.getItemAsync(PIN_HASH_KEY);
}

export async function setParentPin(pin: string): Promise<void> {
  if (!/^\d{4}$/.test(pin)) {
    throw new Error('PIN must be exactly 4 digits.');
  }
  const salt = await getOrCreateSalt();
  const hash = await hashPin(pin, salt);
  await SecureStore.setItemAsync(PIN_HASH_KEY, hash);
}

/** Demo-only quick PIN for Expo Go without Firebase. */
export async function setDemoPin(): Promise<void> {
  if (isFirebaseConfigured) {
    throw new Error('Use the PIN setup form in production mode.');
  }
  await setParentPin(DEMO_PIN);
}

export async function verifyPin(pin: string): Promise<boolean> {
  const stored = await getStoredPinHash();
  if (!stored) {
    return false;
  }
  const salt = await SecureStore.getItemAsync(PIN_SALT_KEY);
  if (!salt) return false;
  const hash = await hashPin(pin, salt);
  return stored === hash;
}

export async function hasPin(): Promise<boolean> {
  const stored = await getStoredPinHash();
  return stored !== null;
}

export async function clearPin(): Promise<void> {
  await SecureStore.deleteItemAsync(PIN_HASH_KEY);
  await SecureStore.deleteItemAsync(PIN_SALT_KEY);
}
