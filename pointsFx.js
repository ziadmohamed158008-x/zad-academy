// احتفال النقاط: صوت احتفال حقيقي + إشعار بصري في كل المنصة
import { playCelebrationSound } from "@/lib/sound";

export function playCoinSound() {
  playCelebrationSound();
}

export function celebratePoints(amount, label = "نقطة") {
  const value = Number(amount || 0);
  if (!value || value <= 0) return;
  window.dispatchEvent(new CustomEvent("zad:points", { detail: { amount: value, label } }));
}