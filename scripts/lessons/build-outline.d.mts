import type { Plugin } from "vite";

export function generateOutline(): Promise<{ files: number; changed: number }>;
export function lessonOutline(): Plugin;
