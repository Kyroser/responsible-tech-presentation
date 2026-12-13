import type { Slide } from "../../types";
import { act1 } from "./act1";
import { act2 } from "./act2";
import { act3 } from "./act3";
import { act4 } from "./act4";
import { act5 } from "./act5";
import { act6 } from "./act6";
import { act7 } from "./act7";

export const SLIDES: Slide[] = [...act1, ...act2, ...act3, ...act4, ...act5, ...act6, ...act7];

export const SLIDE_COUNT = SLIDES.length;

export function getSlide(index: number): Slide {
  return SLIDES[Math.max(0, Math.min(SLIDES.length - 1, index))];
}
