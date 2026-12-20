import { Question } from '../types/game';
import { LEVEL_01_QUESTIONS } from './levels/level01';
import { LEVEL_02_QUESTIONS } from './levels/level02';
import { LEVEL_03_QUESTIONS } from './levels/level03';
import { LEVEL_04_QUESTIONS } from './levels/level04';
import { LEVEL_05_QUESTIONS } from './levels/level05';
import { LEVEL_06_QUESTIONS } from './levels/level06';
import { LEVEL_07_QUESTIONS } from './levels/level07';
import { LEVEL_08_QUESTIONS } from './levels/level08';
import { LEVEL_09_QUESTIONS } from './levels/level09';
import { LEVEL_10_QUESTIONS } from './levels/level10';
import { LEVEL_11_QUESTIONS } from './levels/level11';
import { LEVEL_12_QUESTIONS } from './levels/level12';
import { LEVEL_13_QUESTIONS } from './levels/level13';

export const QUESTIONS_BY_LEVEL: Record<number, Question[]> = {
  1: LEVEL_01_QUESTIONS,
  2: LEVEL_02_QUESTIONS,
  3: LEVEL_03_QUESTIONS,
  4: LEVEL_04_QUESTIONS,
  5: LEVEL_05_QUESTIONS,
  6: LEVEL_06_QUESTIONS,
  7: LEVEL_07_QUESTIONS,
  8: LEVEL_08_QUESTIONS,
  9: LEVEL_09_QUESTIONS,
  10: LEVEL_10_QUESTIONS,
  11: LEVEL_11_QUESTIONS,
  12: LEVEL_12_QUESTIONS,
  13: LEVEL_13_QUESTIONS,
};

export const QUESTIONS: Question[] = [
  ...LEVEL_01_QUESTIONS,
  ...LEVEL_02_QUESTIONS,
  ...LEVEL_03_QUESTIONS,
  ...LEVEL_04_QUESTIONS,
  ...LEVEL_05_QUESTIONS,
  ...LEVEL_06_QUESTIONS,
  ...LEVEL_07_QUESTIONS,
  ...LEVEL_08_QUESTIONS,
  ...LEVEL_09_QUESTIONS,
  ...LEVEL_10_QUESTIONS,
  ...LEVEL_11_QUESTIONS,
  ...LEVEL_12_QUESTIONS,
  ...LEVEL_13_QUESTIONS,
];
