import type { Question } from '../types';

/**
 * Shuffle a paper so neither question order nor the correct-answer
 * position is predictable.
 *
 * Correct positions are BALANCED, not just random: over a paper the
 * correct option lands in each slot (A/B/C/D) about equally often, so a
 * run of questions never has the answer in the same position throughout
 * (the old sample bank had correctAnswer = 1 for almost every question).
 * Distractor order is shuffled too. The correct option text is preserved;
 * only its index changes.
 */

type Rng = () => number;

export function shuffleArray<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Balanced target slots for `n` questions with `slots` options each. */
function balancedTargets(n: number, slots: number, rng: Rng): number[] {
  const targets: number[] = [];
  while (targets.length + slots <= n) {
    targets.push(...shuffleArray([...Array(slots).keys()], rng));
  }
  const remainder = n - targets.length;
  if (remainder > 0) {
    targets.push(...shuffleArray([...Array(slots).keys()], rng).slice(0, remainder));
  }
  return shuffleArray(targets, rng);
}

export function shuffleQuestions(
  questions: readonly Question[],
  rng: Rng = Math.random,
): Question[] {
  const paper = shuffleArray(questions, rng);
  if (paper.length === 0) return paper;
  const slots = Math.max(...paper.map((q) => q.options?.length ?? 0), 1);
  const targets = balancedTargets(paper.length, slots, rng);

  return paper.map((q, i) => {
    const options = q.options ?? [];
    if (
      options.length < 2 ||
      !Number.isInteger(q.correctAnswer) ||
      q.correctAnswer < 0 ||
      q.correctAnswer >= options.length
    ) {
      return { ...q, options: [...options] };
    }
    const target = targets[i] % options.length;
    const correct = options[q.correctAnswer];
    const distractors = shuffleArray(
      options.filter((_, idx) => idx !== q.correctAnswer),
      rng,
    );
    const shuffled: string[] = [];
    let d = 0;
    for (let slot = 0; slot < options.length; slot++) {
      shuffled.push(slot === target ? correct : distractors[d++]);
    }
    return { ...q, options: shuffled, correctAnswer: target };
  });
}
