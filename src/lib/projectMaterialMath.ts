export type QuantityCalculation =
  | { status:'empty' | 'incomplete' }
  | { status:'invalid' }
  | { status:'ready'; value:number; withReserve:number };

function positiveNumber(value: string) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

function positiveInteger(value: string) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
}

export function calculateSurfaceArea(lengthMm: string, widthMm: string, quantity: string): QuantityCalculation {
  const values = [lengthMm, widthMm, quantity];
  if (values.every(value => value.trim() === '')) return { status:'empty' };
  if (values.some(value => value.trim() === '')) return { status:'incomplete' };
  const length = positiveNumber(lengthMm);
  const width = positiveNumber(widthMm);
  const count = positiveInteger(quantity);
  if (!length || !width || !count) return { status:'invalid' };
  const value = length * width * count / 1_000_000;
  return { status:'ready', value, withReserve:value * 1.1 };
}

export function calculateLinearLength(lengthMm: string, quantity: string): QuantityCalculation {
  const values = [lengthMm, quantity];
  if (values.every(value => value.trim() === '')) return { status:'empty' };
  if (values.some(value => value.trim() === '')) return { status:'incomplete' };
  const length = positiveNumber(lengthMm);
  const count = positiveInteger(quantity);
  if (!length || !count) return { status:'invalid' };
  const value = length * count / 1000;
  return { status:'ready', value, withReserve:value * 1.1 };
}

export function calculateFastenerCount(joints: string, perJoint: string) {
  if (!joints.trim() && !perJoint.trim()) return { status:'empty' as const };
  if (!joints.trim() || !perJoint.trim()) return { status:'incomplete' as const };
  const jointCount = positiveInteger(joints);
  const fastenersPerJoint = positiveInteger(perJoint);
  if (!jointCount || !fastenersPerJoint) return { status:'invalid' as const };
  const total = jointCount * fastenersPerJoint;
  return { status:'ready' as const, total, withReserve:Math.ceil(total * 1.1) };
}

export type RectangularPart = { lengthMm:number; widthMm:number; quantity:number };

export function estimateSheetCount(parts: RectangularPart[], sheetWidthMm: string, sheetLengthMm: string) {
  if (parts.length === 0) return { status:'unavailable' as const };
  const sheetWidth = positiveNumber(sheetWidthMm);
  const sheetLength = positiveNumber(sheetLengthMm);
  if (!sheetWidth || !sheetLength) return { status:'invalid' as const };
  const totalArea = parts.reduce((total, part) => total + part.lengthMm * part.widthMm * part.quantity, 0) / 1_000_000;
  const sheetArea = sheetWidth * sheetLength / 1_000_000;
  const cannotFit = parts.some(part =>
    !((part.lengthMm <= sheetLength && part.widthMm <= sheetWidth)
      || (part.lengthMm <= sheetWidth && part.widthMm <= sheetLength)),
  );
  return {
    status:'ready' as const,
    totalArea,
    withReserve:totalArea * 1.1,
    lowerBoundSheets:Math.ceil(totalArea * 1.1 / sheetArea),
    cannotFit,
  };
}
