export type WoodVolumeValues = {
  length: string;
  width: string;
  thickness: string;
  quantity: string;
};

export type WoodVolumeCalculation =
  | { status: 'empty' | 'incomplete'; message: string }
  | { status: 'invalid'; message: string; invalidFields: Array<keyof WoodVolumeValues> }
  | { status: 'ready'; netCubicMeters: number; reserveCubicMeters: number };

export function calculateWoodVolume(values: WoodVolumeValues, reservePercent = 15): WoodVolumeCalculation {
  const fields = Object.keys(values) as Array<keyof WoodVolumeValues>;
  const enteredFields = fields.filter(field => values[field].trim() !== '');

  if (enteredFields.length === 0) {
    return { status: 'empty', message: 'Введите размеры и количество деталей, чтобы увидеть расчёт.' };
  }

  if (enteredFields.length < fields.length) {
    return { status: 'incomplete', message: 'Заполните все четыре поля для расчёта.' };
  }

  const dimensions: Array<keyof Pick<WoodVolumeValues, 'length' | 'width' | 'thickness'>> = ['length', 'width', 'thickness'];
  const invalidFields: Array<keyof WoodVolumeValues> = dimensions.filter(field => {
    const value = Number(values[field]);
    return !Number.isFinite(value) || value <= 0;
  });
  const quantity = Number(values.quantity);
  if (!Number.isFinite(quantity) || quantity <= 0 || !Number.isInteger(quantity)) {
    invalidFields.push('quantity');
  }

  if (invalidFields.length > 0) {
    return {
      status: 'invalid',
      message: 'Размеры должны быть больше нуля, а количество — целым числом больше нуля.',
      invalidFields,
    };
  }

  const length = Number(values.length);
  const width = Number(values.width);
  const thickness = Number(values.thickness);
  const netCubicMeters = (length * width * thickness * quantity) / 1_000_000_000;
  const safeReservePercent = Number.isFinite(reservePercent) ? Math.min(20, Math.max(5, reservePercent)) : 15;
  const reserveCubicMeters = netCubicMeters * (1 + safeReservePercent / 100);

  if (!Number.isFinite(netCubicMeters) || !Number.isFinite(reserveCubicMeters)) {
    return {
      status: 'invalid',
      message: 'Получилось слишком большое значение. Проверьте размеры и количество.',
      invalidFields: fields,
    };
  }

  return { status: 'ready', netCubicMeters, reserveCubicMeters };
}
