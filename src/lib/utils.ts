import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { UserQuantumLevel } from "../types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateQuantumLevel(checkInsCount: number, timelineCount: number): UserQuantumLevel {
  const totalXP = (checkInsCount * 50) + (timelineCount * 100);
  const level = Math.floor(totalXP / 300) + 1;
  const currentXP = totalXP % 300;
  
  let title: UserQuantumLevel['title'] = 'Observador Iniciante';
  if (level >= 3) title = 'Co-Criador Consciente';
  if (level >= 7) title = 'Alquimista do Campo';
  if (level >= 12) title = 'Mestre do Salto Quântico';

  return {
    level,
    currentXP,
    nextLevelXP: 300,
    title
  };
}
