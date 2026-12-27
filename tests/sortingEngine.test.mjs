import test from "node:test";
import assert from "node:assert/strict";

function generateBubbleSortSteps(input) {
  const arr = [...input];
  const n = arr.length;
  const sorted = [];
  let comparisons = 0;
  let swaps = 0;
  const steps = [{ array: [...arr], comparisons, swaps, sortedIndices: [] }];

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      comparisons++;
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps++;
        swapped = true;
      }
      steps.push({ array: [...arr], comparisons, swaps, sortedIndices: [...sorted] });
    }
    sorted.push(n - 1 - i);
    if (!swapped) break;
  }
  steps.push({
    array: [...arr],
    comparisons,
    swaps,
    sortedIndices: arr.map((_, i) => i),
  });
  return steps;
}

function generateSelectionSortSteps(input) {
  const arr = [...input];
  const n = arr.length;
  const sorted = [];
  let comparisons = 0;
  let swaps = 0;
  const steps = [{ array: [...arr], comparisons, swaps, sortedIndices: [] }];

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      comparisons++;
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      swaps++;
    }
    sorted.push(i);
    steps.push({ array: [...arr], comparisons, swaps, sortedIndices: [...sorted] });
  }
  steps.push({
    array: [...arr],
    comparisons,
    swaps,
    sortedIndices: arr.map((_, i) => i),
  });
  return steps;
}

function generateInsertionSortSteps(input) {
  const arr = [...input];
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;
  const steps = [{ array: [...arr], comparisons, swaps, sortedIndices: [0] }];

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0) {
      comparisons++;
      if (arr[j] > key) {
        arr[j + 1] = arr[j];
        swaps++;
        j--;
      } else {
        break;
      }
    }
    arr[j + 1] = key;
    steps.push({ array: [...arr], comparisons, swaps, sortedIndices: [] });
  }
  steps.push({
    array: [...arr],
    comparisons,
    swaps,
    sortedIndices: arr.map((_, i) => i),
  });
  return steps;
}

test("Bubble, Selection, and Insertion Sort all produce the exact sorted output deterministically", () => {
  const cases = [
    [42, 18, 65, 27, 9, 51],
    [5, 4, 3, 2, 1],
    [1, 2, 3, 4, 5],
    [7, 7, 2, 9, 2],
  ];

  for (const input of cases) {
    const expected = [...input].sort((a, b) => a - b);

    const bSteps = generateBubbleSortSteps(input);
    const sSteps = generateSelectionSortSteps(input);
    const iSteps = generateInsertionSortSteps(input);

    assert.deepEqual(bSteps.at(-1).array, expected);
    assert.deepEqual(sSteps.at(-1).array, expected);
    assert.deepEqual(iSteps.at(-1).array, expected);

    // Selection sort never exceeds n - 1 swaps
    assert.ok(sSteps.at(-1).swaps <= input.length - 1);
  }
});
