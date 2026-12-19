export function makeOtp(seed) {
  let h = 7;
  const s = String(seed ?? Math.random());
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9000;
  return String(1000 + h);
}

export function makeOrderId(seed, prefix = 'SW') {
  let h = 11;
  const s = String(seed ?? Math.random());
  for (let i = 0; i < s.length; i++) h = (h * 37 + s.charCodeAt(i)) % 100000;
  return `${prefix}${String(10000 + h).slice(0, 5)}${String.fromCharCode(65 + (h % 26))}`;
}

export function makeBatchId(n) {
  return `B-${2000 + (n % 8000)}`;
}
