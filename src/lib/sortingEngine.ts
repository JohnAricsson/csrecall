export type SortAlgorithmId = "bubble" | "selection" | "insertion";

export interface SortStep {
  array: number[];
  comparing: [number, number] | null;
  swapping: [number, number] | null;
  sortedIndices: number[];
  comparisons: number;
  swaps: number;
  description: string;
  done: boolean;
}

export function generateBubbleSortSteps(input: number[]): SortStep[] {
  const arr = [...input];
  const n = arr.length;
  const steps: SortStep[] = [];
  const sorted: number[] = [];
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: null,
    swapping: null,
    sortedIndices: [],
    comparisons: 0,
    swaps: 0,
    description: "Ready to run Bubble Sort.",
    done: n <= 1,
  });

  if (n <= 1) return steps;

  for (let i = 0; i < n - 1; i++) {
    let swappedThisPass = false;
    for (let j = 0; j < n - 1 - i; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [j, j + 1],
        swapping: null,
        sortedIndices: [...sorted],
        comparisons,
        swaps,
        description: `Compare arr[${j}] (${arr[j]}) and arr[${j + 1}] (${arr[j + 1]})`,
        done: false,
      });

      if (arr[j]! > arr[j + 1]!) {
        const tmp = arr[j]!;
        arr[j] = arr[j + 1]!;
        arr[j + 1] = tmp;
        swaps++;
        swappedThisPass = true;
        steps.push({
          array: [...arr],
          comparing: null,
          swapping: [j, j + 1],
          sortedIndices: [...sorted],
          comparisons,
          swaps,
          description: `Swap ${arr[j + 1]} and ${arr[j]} so larger value bubbles right`,
          done: false,
        });
      }
    }
    sorted.push(n - 1 - i);
    if (!swappedThisPass) {
      for (let k = 0; k < n - 1 - i; k++) {
        if (!sorted.includes(k)) sorted.push(k);
      }
      break;
    }
  }

  const allSorted = Array.from({ length: n }, (_, idx) => idx);
  steps.push({
    array: [...arr],
    comparing: null,
    swapping: null,
    sortedIndices: allSorted,
    comparisons,
    swaps,
    description: `Sorted! ${comparisons} comparisons, ${swaps} swaps.`,
    done: true,
  });

  return steps;
}

export function generateSelectionSortSteps(input: number[]): SortStep[] {
  const arr = [...input];
  const n = arr.length;
  const steps: SortStep[] = [];
  const sorted: number[] = [];
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: null,
    swapping: null,
    sortedIndices: [],
    comparisons: 0,
    swaps: 0,
    description: "Ready to run Selection Sort.",
    done: n <= 1,
  });

  if (n <= 1) return steps;

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [minIdx, j],
        swapping: null,
        sortedIndices: [...sorted],
        comparisons,
        swaps,
        description: `Compare current min arr[${minIdx}] (${arr[minIdx]}) with arr[${j}] (${arr[j]})`,
        done: false,
      });

      if (arr[j]! < arr[minIdx]!) {
        minIdx = j;
      }
    }

    if (minIdx !== i) {
      const tmp = arr[i]!;
      arr[i] = arr[minIdx]!;
      arr[minIdx] = tmp;
      swaps++;
      steps.push({
        array: [...arr],
        comparing: null,
        swapping: [i, minIdx],
        sortedIndices: [...sorted],
        comparisons,
        swaps,
        description: `Place smallest value (${arr[i]}) at index ${i}`,
        done: false,
      });
    }
    sorted.push(i);
  }

  const allSorted = Array.from({ length: n }, (_, idx) => idx);
  steps.push({
    array: [...arr],
    comparing: null,
    swapping: null,
    sortedIndices: allSorted,
    comparisons,
    swaps,
    description: `Sorted! ${comparisons} comparisons, ${swaps} swaps.`,
    done: true,
  });

  return steps;
}

export function generateInsertionSortSteps(input: number[]): SortStep[] {
  const arr = [...input];
  const n = arr.length;
  const steps: SortStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: null,
    swapping: null,
    sortedIndices: n > 0 ? [0] : [],
    comparisons: 0,
    swaps: 0,
    description: "Ready to run Insertion Sort.",
    done: n <= 1,
  });

  if (n <= 1) return steps;

  for (let i = 1; i < n; i++) {
    let j = i;
    while (j > 0) {
      comparisons++;
      const sortedPrefix = Array.from({ length: i }, (_, k) => k);
      steps.push({
        array: [...arr],
        comparing: [j - 1, j],
        swapping: null,
        sortedIndices: sortedPrefix,
        comparisons,
        swaps,
        description: `Compare arr[${j - 1}] (${arr[j - 1]}) with key arr[${j}] (${arr[j]})`,
        done: false,
      });

      if (arr[j - 1]! > arr[j]!) {
        const tmp = arr[j - 1]!;
        arr[j - 1] = arr[j]!;
        arr[j] = tmp;
        swaps++;
        steps.push({
          array: [...arr],
          comparing: null,
          swapping: [j - 1, j],
          sortedIndices: sortedPrefix,
          comparisons,
          swaps,
          description: `Shift ${arr[j]} right to insert ${arr[j - 1]}`,
          done: false,
        });
        j--;
      } else {
        break;
      }
    }
  }

  const allSorted = Array.from({ length: n }, (_, idx) => idx);
  steps.push({
    array: [...arr],
    comparing: null,
    swapping: null,
    sortedIndices: allSorted,
    comparisons,
    swaps,
    description: `Sorted! ${comparisons} comparisons, ${swaps} swaps.`,
    done: true,
  });

  return steps;
}

export function generateSortSteps(
  algorithm: SortAlgorithmId,
  input: number[],
): SortStep[] {
  switch (algorithm) {
    case "bubble":
      return generateBubbleSortSteps(input);
    case "selection":
      return generateSelectionSortSteps(input);
    case "insertion":
      return generateInsertionSortSteps(input);
  }
}

export function createRandomArray(length = 7, min = 12, max = 96): number[] {
  const result: number[] = [];
  while (result.length < length) {
    const val = Math.floor(Math.random() * (max - min + 1)) + min;
    if (!result.includes(val)) result.push(val);
  }
  return result;
}
