function parseDecimal(value) {
  const match = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(String(value));
  if (!match) throw new RangeError(`无法解析数值：${value}`);
  const [, sign, intPart, fracPart = '', expPart = '0'] = match;
  let digits = intPart + fracPart;
  let scale = fracPart.length - Number(expPart);
  if (scale < 0) {
    digits += '0'.repeat(-scale);
    scale = 0;
  }
  return { int: sign ? -BigInt(digits) : BigInt(digits), scale };
}

function roundToCents({ int, scale }) {
  const negative = int < 0n;
  const abs = negative ? -int : int;
  let cents;
  if (scale <= 2) {
    cents = abs * 10n ** BigInt(2 - scale);
  } else {
    const unit = 10n ** BigInt(scale - 2);
    const quotient = abs / unit;
    cents = (abs % unit) * 2n >= unit ? quotient + 1n : quotient;
  }
  return Number(negative ? -cents : cents) / 100;
}

export function lowStockItems(items, threshold) {
  return items
    .filter((item) => item.stock < threshold)
    .map((item) => item.name)
    .sort();
}

export function totalValue(items) {
  let sum = { int: 0n, scale: 0 };
  for (const { price, stock } of items) {
    const p = parseDecimal(price);
    const s = parseDecimal(stock);
    const scale = p.scale + s.scale;
    const product = p.int * s.int;
    if (scale > sum.scale) {
      sum = { int: sum.int * 10n ** BigInt(scale - sum.scale), scale };
    }
    sum = { int: sum.int + product * 10n ** BigInt(sum.scale - scale), scale: sum.scale };
  }
  return roundToCents(sum);
}
