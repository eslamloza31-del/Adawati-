export type UnitCategory =
  | 'length'
  | 'weight'
  | 'temperature'
  | 'volume'
  | 'data'
  | 'speed'
  | 'area'
  | 'time';

export interface UnitDefinition {
  id: string;
  toBase: (val: number) => number;
  fromBase: (val: number) => number;
}

const linear = (factorToBase: number): Omit<UnitDefinition, 'id'> => ({
  toBase: (v) => v * factorToBase,
  fromBase: (v) => v / factorToBase,
});

export const UNIT_CATEGORIES: Record<UnitCategory, UnitDefinition[]> = {
  length: [
    { id: 'm', ...linear(1) },
    { id: 'km', ...linear(1000) },
    { id: 'cm', ...linear(0.01) },
    { id: 'mm', ...linear(0.001) },
    { id: 'mi', ...linear(1609.344) },
    { id: 'yd', ...linear(0.9144) },
    { id: 'ft', ...linear(0.3048) },
    { id: 'in', ...linear(0.0254) },
  ],
  weight: [
    { id: 'kg', ...linear(1) },
    { id: 'g', ...linear(0.001) },
    { id: 'mg', ...linear(0.000001) },
    { id: 'lb', ...linear(0.45359237) },
    { id: 'oz', ...linear(0.028349523125) },
    { id: 't', ...linear(1000) },
  ],
  temperature: [
    { id: 'c', toBase: (v) => v, fromBase: (v) => v },
    { id: 'f', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
    { id: 'k', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
  ],
  volume: [
    { id: 'l', ...linear(1) },
    { id: 'ml', ...linear(0.001) },
    { id: 'gal', ...linear(3.785411784) },
    { id: 'cup', ...linear(0.2365882365) },
    { id: 'm3', ...linear(1000) },
  ],
  data: [
    { id: 'b', ...linear(1) },
    { id: 'kb', ...linear(1024) },
    { id: 'mb', ...linear(1024 ** 2) },
    { id: 'gb', ...linear(1024 ** 3) },
    { id: 'tb', ...linear(1024 ** 4) },
  ],
  speed: [
    { id: 'mps', ...linear(1) },
    { id: 'kph', ...linear(1 / 3.6) },
    { id: 'mph', ...linear(0.44704) },
    { id: 'knot', ...linear(0.5144444444) },
  ],
  area: [
    { id: 'sqm', ...linear(1) },
    { id: 'sqkm', ...linear(1_000_000) },
    { id: 'sqft', ...linear(0.09290304) },
    { id: 'ha', ...linear(10_000) },
    { id: 'acre', ...linear(4046.8564224) },
  ],
  time: [
    { id: 's', ...linear(1) },
    { id: 'min', ...linear(60) },
    { id: 'h', ...linear(3600) },
    { id: 'd', ...linear(86400) },
    { id: 'wk', ...linear(604800) },
  ],
};

export function convertUnit(
  category: UnitCategory,
  value: number,
  fromUnitId: string,
  toUnitId: string
): number {
  if (!Number.isFinite(value)) {
    throw new Error('Invalid numeric input');
  }
  const units = UNIT_CATEGORIES[category];
  const fromUnit = units.find((u) => u.id === fromUnitId);
  const toUnit = units.find((u) => u.id === toUnitId);
  if (!fromUnit || !toUnit) {
    throw new Error('Unknown unit');
  }
  const baseVal = fromUnit.toBase(value);
  const result = toUnit.fromBase(baseVal);
  return Math.abs(result) < 1e-12 ? 0 : result;
}

export function formatConvertedNumber(val: number): string {
  if (!Number.isFinite(val)) return '0';
  if (val === 0) return '0';
  const abs = Math.abs(val);
  if (abs >= 1e9 || abs < 1e-6) {
    return val.toPrecision(6);
  }
  return Number(val.toPrecision(8)).toString();
}
