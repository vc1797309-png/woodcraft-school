import { useState } from 'react';
import { calculateWoodVolume, type WoodVolumeValues } from '../lib/woodVolume';
import { ArrowDownToLine, Save } from 'lucide-react';
import { useWoodcraftProgress } from '../hooks/useWoodcraftProgress';
import { calculationSignature, saveCalculation as saveCalculationRecord } from '../lib/woodcraftProgress';
import './project-volume-calculator.css';

const volumeNumberFormat = new Intl.NumberFormat('ru-RU', { maximumSignificantDigits: 8 });
const currencyFormat = new Intl.NumberFormat('ru-RU', { style:'currency', currency:'RUB', maximumFractionDigits:0 });
const productGuidance = {
  shelf: 'Для небольшой полки 18–20 мм — только стартовый ориентир: допустимый пролёт и нагрузку проверяйте по проекту.',
  stool: 'Для сиденья учебного табурета часто рассматривают 20–25 мм; ножки и царги рассчитываются отдельно.',
  box: 'Для небольшого корпуса можно рассматривать лист 12–18 мм; толщину сверяйте с размерами, крепежом и назначением.',
} as const;

export function ProjectVolumeCalculator({ projectId }: { projectId: string }) {
  const { progress } = useWoodcraftProgress();
  const [values, setValues] = useState<WoodVolumeValues>({
    length: '',
    width: '',
    thickness: '',
    quantity: '',
  });
  const [productType, setProductType] = useState<'shelf' | 'stool' | 'box'>('shelf');
  const [reservePercent, setReservePercent] = useState(15);
  const [pricePerCubicMeter, setPricePerCubicMeter] = useState('');
  const calculation = calculateWoodVolume(values, reservePercent);
  const fieldId = (field: keyof WoodVolumeValues) => `wood-volume-${projectId}-${field}`;
  const updateField = (field: keyof WoodVolumeValues, value: string) => {
    setValues(current => ({ ...current, [field]: value }));
  };
  const parsedPrice = pricePerCubicMeter.trim() ? Number(pricePerCubicMeter) : null;
  const priceIsInvalid = parsedPrice !== null && (!Number.isFinite(parsedPrice) || parsedPrice < 0);
  const estimatedCost = calculation.status === 'ready' && parsedPrice !== null && !priceIsInvalid
    ? calculation.reserveCubicMeters * parsedPrice
    : null;
  const signature = calculation.status === 'ready' ? calculationSignature([
    projectId, productType, values.length, values.width, values.thickness, values.quantity, reservePercent,
    parsedPrice ?? '',
  ]) : '';
  const alreadySaved = Boolean(signature && progress.calculationSignatures.includes(signature));

  const saveCurrentCalculation = () => {
    if (calculation.status !== 'ready' || !signature || priceIsInvalid) return;
    saveCalculationRecord({
      projectId,
      productType,
      lengthMm: Number(values.length),
      widthMm: Number(values.width),
      thicknessMm: Number(values.thickness),
      quantity: Number(values.quantity),
      reservePercent,
      pricePerCubicMeter: parsedPrice,
      netCubicMeters: calculation.netCubicMeters,
      reserveCubicMeters: calculation.reserveCubicMeters,
      estimatedCost,
    }, signature);
  };

  const downloadCurrentCalculation = () => {
    if (calculation.status !== 'ready' || typeof window === 'undefined' || priceIsInvalid) return;
    const lines = [
      'РАСЧЁТ ОБЪЁМА ДРЕВЕСИНЫ',
      `Проект: ${projectId}`,
      `Изделие: ${productType === 'shelf' ? 'полка' : productType === 'stool' ? 'табурет' : 'коробка'}`,
      `Размер одной детали: ${values.length} × ${values.width} × ${values.thickness} мм`,
      `Количество: ${values.quantity}`,
      `Формула: V = длина × ширина × толщина × количество / 1 000 000 000`,
      `Чистый объём: ${volumeNumberFormat.format(calculation.netCubicMeters)} м³`,
      `Запас: ${reservePercent}%`,
      `Объём с запасом: ${volumeNumberFormat.format(calculation.reserveCubicMeters)} м³`,
      ...(parsedPrice !== null ? [`Цена поставщика: ${currencyFormat.format(parsedPrice)} за м³`, `Ориентир стоимости: ${estimatedCost === null ? 'не рассчитан' : currencyFormat.format(estimatedCost)}`] : []),
      'Важно: это оценка геометрического объёма, а не карта раскроя или смета отходов.',
    ];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type:'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `raschet-obema-${projectId}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return <section className="project-volume-calculator" aria-labelledby={`wood-volume-heading-${projectId}`}>
    <div className="project-volume-heading">
      <span className="project-volume-kicker">Быстрая оценка</span>
      <h3 id={`wood-volume-heading-${projectId}`}>Калькулятор объёма древесины</h3>
      <p>Выберите тип изделия и укажите размер одной детали с общим количеством одинаковых деталей.</p>
    </div>

    <label className="project-volume-field project-volume-product" htmlFor={`wood-volume-${projectId}-product`}>
      <span>Тип изделия</span>
      <select id={`wood-volume-${projectId}-product`} value={productType} onChange={event => setProductType(event.target.value as typeof productType)}>
        <option value="shelf">Полка</option>
        <option value="stool">Табурет</option>
        <option value="box">Коробка</option>
      </select>
    </label>
    <p className="project-volume-guidance" role="note">{productGuidance[productType]}</p>

    <div className="project-volume-fields">
      {([
        { field:'length', label:'Длина', unit:'мм', inputMode:'decimal' },
        { field:'width', label:'Ширина', unit:'мм', inputMode:'decimal' },
        { field:'thickness', label:'Толщина', unit:'мм', inputMode:'decimal' },
        { field:'quantity', label:'Количество', unit:'шт.', inputMode:'numeric' },
      ] as const).map(({ field, label, unit, inputMode }) => {
        const invalid = calculation.status === 'invalid' && calculation.invalidFields.includes(field);
        return <label className="project-volume-field" htmlFor={fieldId(field)} key={field}>
          <span>{label} <small>({unit})</small></span>
          <input
            id={fieldId(field)}
            data-testid={`wood-volume-${field}`}
            type="number"
            min={field === 'quantity' ? '1' : '0'}
            step={field === 'quantity' ? '1' : 'any'}
            inputMode={inputMode}
            value={values[field]}
            aria-invalid={invalid}
            aria-describedby={`wood-volume-hint-${projectId}`}
            onChange={event => updateField(field, event.target.value)}
          />
        </label>;
      })}
    </div>

    <label className="project-volume-reserve" htmlFor={`wood-volume-${projectId}-reserve`}>
      <span>Запас на подгонку</span><strong>{reservePercent}%</strong>
      <input
        id={`wood-volume-${projectId}-reserve`}
        type="range"
        min="5"
        max="20"
        step="1"
        value={reservePercent}
        onChange={event => setReservePercent(Number(event.target.value))}
        aria-label={`Запас на подгонку: ${reservePercent} процентов`}
      />
      <span className="project-volume-range-labels"><small>5%</small><small>20%</small></span>
    </label>
    <label className="project-volume-field project-volume-price" htmlFor={`wood-volume-${projectId}-price`}>
      <span>Цена материала <small>(₽ за м³, необязательно)</small></span>
      <input
        id={`wood-volume-${projectId}-price`}
        type="number"
        min="0"
        step="any"
        inputMode="decimal"
        value={pricePerCubicMeter}
        onChange={event => setPricePerCubicMeter(event.target.value)}
        aria-invalid={priceIsInvalid}
        aria-describedby={`wood-volume-hint-${projectId}`}
      />
    </label>

    <div className="project-volume-results" role="status" aria-live="polite" data-testid="wood-volume-result">
      {calculation.status === 'ready' ? <>
        <div className="project-volume-result">
          <span>Чистый объём деталей</span>
          <strong>{volumeNumberFormat.format(calculation.netCubicMeters)} м³</strong>
        </div>
        <div className="project-volume-result project-volume-with-reserve">
          <span>С ориентировочным запасом {reservePercent}%</span>
          <strong>{volumeNumberFormat.format(calculation.reserveCubicMeters)} м³</strong>
        </div>
        {estimatedCost !== null && <div className="project-volume-result">
          <span>Ориентир стоимости по введённой цене</span><strong>{currencyFormat.format(estimatedCost)}</strong>
        </div>}
      </> : <p className={calculation.status === 'invalid' ? 'project-volume-message is-error' : 'project-volume-message'}>
        {calculation.message}
      </p>}
      {priceIsInvalid && <p className="project-volume-message is-error">Цена должна быть нулём или положительным числом.</p>}
    </div>

    <div className="project-volume-actions">
      <button className="button-outline" type="button" onClick={saveCurrentCalculation} disabled={calculation.status !== 'ready' || priceIsInvalid} data-testid="save-wood-volume-calculation">
        <Save size={15} aria-hidden="true"/>{alreadySaved ? 'Расчёт сохранён' : 'Сохранить расчёт · +25 баллов'}
      </button>
      <button className="button-quiet" type="button" onClick={downloadCurrentCalculation} disabled={calculation.status !== 'ready' || priceIsInvalid} data-testid="download-wood-volume-calculation">
        <ArrowDownToLine size={15} aria-hidden="true"/>Скачать TXT
      </button>
    </div>
    {progress.lastCalculation?.projectId === projectId && <p className="project-volume-saved" data-testid="last-saved-calculation">
      Последний сохранённый расчёт: {volumeNumberFormat.format(progress.lastCalculation.reserveCubicMeters)} м³ с запасом {progress.lastCalculation.reservePercent}%.
    </p>}

    <p className="project-volume-hint" id={`wood-volume-hint-${projectId}`}>
      Формула: V = длина × ширина × толщина × количество ÷ 1 000 000 000. Запас — пользовательская оценка, а цена вводится по актуальному прайсу поставщика. Расчёт не учитывает карту раскроя, сортность, дефекты, влажность и фактические отходы.
    </p>
  </section>;
}
