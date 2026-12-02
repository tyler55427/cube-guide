const layers = {
  R: ['x', 1, -1], L: ['x', -1, 1], M: ['x', 0, 1],
  U: ['y', 1, -1], D: ['y', -1, 1], E: ['y', 0, 1],
  F: ['z', 1, -1], B: ['z', -1, 1], S: ['z', 0, -1],
  x: ['x', null, -1], y: ['y', null, -1], z: ['z', null, -1]
};

export function moveSpec(token) {
  if (!/^[RLUDFBMESrludfbxyz](?:2|')?$/.test(token)) throw new Error('未知记号 ' + token);
  const base = token[0];
  const wide = 'rludfb'.includes(base);
  const [axis, layer, sign] = layers[wide ? base.toUpperCase() : base];
  const quarters = sign * (token.endsWith('2') ? 2 : token.endsWith("'") ? -1 : 1);
  return { axis, quarters, includes: position =>
    layer === null || position[axis] === layer || (wide && position[axis] === 0) };
}

export function inverse(token) {
  if (token.endsWith('2')) return token;
  return token.endsWith("'") ? token[0] : token + "'";
}

export function caseSetup(row) {
  const solution = row.solutions[0].split(' ');
  const grip = [];
  // A slice, wide turn or regrip can change the centre colours during a solve.
  // Orient the solved cube first so the inverse sequence starts the case in the standard grip.
  for (const token of solution) {
    const move = moveSpec(token);
    if (!move.includes({x: 0, y: 0, z: 0})) continue;
    const suffix = Math.abs(move.quarters) === 2 ? '2' : move.quarters > 0 ? "'" : '';
    grip.push(move.axis + suffix);
  }
  return [...grip, ...solution.reverse().map(inverse)];
}
