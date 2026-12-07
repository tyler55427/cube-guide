// SpeedCubeDB F2L order, expressed as the existing one-based case IDs.
// Keep these IDs stable for URLs, saved drafts and the published catalogue.
const f2lOrder = [
  1, 2, 4, 3, 5, 6, 7, 8, 10, 9,
  28, 27, 30, 29, 31, 32, 33, 34, 11, 12, 13, 14, 35, 36,
  15, 16, 17, 18, 20, 19, 22, 21, 23, 25, 24, 26, 37, 38, 40, 39, 41
];

// Keep the original route IDs when consolidating cases.
const retiredOllIndex = 44;

export function caseIndexForRoute(group, index) {
  return group === 'oll' && index === retiredOllIndex ? 40 : index;
}

export function orderedCaseIndices(group, rows) {
  if (group === 'f2l') return f2lOrder.map(id => id - 1);
  const indices = rows.map((_, index) => index);
  if (group !== 'oll') return indices;
  return indices.filter(index => caseIndexForRoute(group, index) === index)
    .sort((a, b) => caseTitle(group, a, rows[a]).localeCompare(
      caseTitle(group, b, rows[b]), undefined, { numeric: true }
    ));
}

export function caseTitle(group, index, row) {
  const number = f2lOrder.indexOf(index + 1) + 1;
  return group === 'f2l' && number ? 'F2L ' + number : row.displayName ?? row.name;
}
