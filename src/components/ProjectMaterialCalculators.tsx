import { useMemo, useState } from 'react';
import type { QuantityCalculation, RectangularPart } from '../lib/projectMaterialMath';
import { calculateFastenerCount, calculateLinearLength, calculateSurfaceArea, estimateSheetCount } from '../lib/projectMaterialMath';
import './project-material-calculators.css';

type CutRow = { id:string; part:string; dimensions:string; quantity:string };

function InputField({ id, label, unit, value, onChange }: {
  id:string;
  label:string;
  unit:string;
  value:string;
  onChange:(value:string)=>void;
}) {
  return <label className="material-calculator-field" htmlFor={id}>
    <span>{label} <small>({unit})</small></span>
    <input id={id} type="number" inputMode="decimal" min="1" step="any" value={value} onChange={event => onChange(event.target.value)}/>
  </label>;
}

function quantityMessage(calculation: QuantityCalculation, unit: string) {
  if (calculation.status === 'ready') return `${calculation.value.toLocaleString('ru-RU', { maximumFractionDigits:3 })} ${unit} без запаса · ${calculation.withReserve.toLocaleString('ru-RU', { maximumFractionDigits:3 })} ${unit} с запасом 10%.`;
  if (calculation.status === 'empty') return 'Введите значения для расчёта.';
  if (calculation.status === 'incomplete') return 'Заполните все поля.';
  return 'Размеры должны быть больше нуля, количество — целым числом.';
}

function rectangularParts(rows: CutRow[]): RectangularPart[] {
  return rows.flatMap(row => {
    const dimensions = row.dimensions.match(/\d+(?:[.,]\d+)?/g)?.map(value => Number(value.replace(',', '.'))) ?? [];
    const quantity = Number(row.quantity.match(/\d+/)?.[0] ?? '');
    if (dimensions.length < 2 || !Number.isInteger(quantity) || quantity < 1 || dimensions.some(value => !Number.isFinite(value) || value <= 0)) return [];
    const sorted = [...dimensions].sort((a, b) => b - a);
    return [{ lengthMm:sorted[0], widthMm:sorted[1], quantity }];
  });
}

export function ProjectMaterialCalculators({ projectId, materials, cutRows }: {
  projectId:string;
  materials:string[];
  cutRows:CutRow[];
}) {
  const [areaLength, setAreaLength] = useState('');
  const [areaWidth, setAreaWidth] = useState('');
  const [areaQuantity, setAreaQuantity] = useState('');
  const [linearLength, setLinearLength] = useState('');
  const [linearQuantity, setLinearQuantity] = useState('');
  const [jointCount, setJointCount] = useState('');
  const [fastenersPerJoint, setFastenersPerJoint] = useState('');
  const [sheetWidth, setSheetWidth] = useState('1525');
  const [sheetLength, setSheetLength] = useState('1525');

  const area = calculateSurfaceArea(areaLength, areaWidth, areaQuantity);
  const linear = calculateLinearLength(linearLength, linearQuantity);
  const fasteners = calculateFastenerCount(jointCount, fastenersPerJoint);
  const sheetParts = useMemo(() => rectangularParts(cutRows), [cutRows]);
  const sheetEstimate = estimateSheetCount(sheetParts, sheetWidth, sheetLength);
  const hasSheetMaterial = materials.some(material => /фанер|мдф|дсп|листов(?:ый|ая|ое|ые)|лист\b/i.test(material));

  return <details className="project-material-calculators" data-testid={`material-calculators-${projectId}`}>
    <summary>Дополнительные расчёты материалов</summary>
    <div className="project-material-calculator-grid">
      <section className="material-calculator-card" aria-labelledby={`area-calc-${projectId}`}>
        <h4 id={`area-calc-${projectId}`}>Площадь поверхности</h4>
        <p>Оценка площади одинаковых прямоугольных деталей для покрытия или листового материала.</p>
        <div className="material-calculator-fields">
          <InputField id={`area-length-${projectId}`} label="Длина" unit="мм" value={areaLength} onChange={setAreaLength}/>
          <InputField id={`area-width-${projectId}`} label="Ширина" unit="мм" value={areaWidth} onChange={setAreaWidth}/>
          <InputField id={`area-quantity-${projectId}`} label="Количество" unit="шт." value={areaQuantity} onChange={setAreaQuantity}/>
        </div>
        <p className="material-calculator-result" role="status" aria-live="polite" data-testid={`area-result-${projectId}`}>{quantityMessage(area, 'м²')}</p>
      </section>

      <section className="material-calculator-card" aria-labelledby={`linear-calc-${projectId}`}>
        <h4 id={`linear-calc-${projectId}`}>Линейный метраж</h4>
        <p>Для реек, кромки или другого материала, который считают по длине.</p>
        <div className="material-calculator-fields material-calculator-fields-two">
          <InputField id={`linear-length-${projectId}`} label="Длина одной детали" unit="мм" value={linearLength} onChange={setLinearLength}/>
          <InputField id={`linear-quantity-${projectId}`} label="Количество" unit="шт." value={linearQuantity} onChange={setLinearQuantity}/>
        </div>
        <p className="material-calculator-result" role="status" aria-live="polite" data-testid={`linear-result-${projectId}`}>{quantityMessage(linear, 'м')}</p>
      </section>

      <section className="material-calculator-card" aria-labelledby={`fastener-calc-${projectId}`}>
        <h4 id={`fastener-calc-${projectId}`}>Количество крепежа</h4>
        <p>Введите число соединений и крепежа на одно соединение по своему плану.</p>
        <div className="material-calculator-fields material-calculator-fields-two">
          <InputField id={`joint-count-${projectId}`} label="Соединений" unit="шт." value={jointCount} onChange={setJointCount}/>
          <InputField id={`fasteners-per-joint-${projectId}`} label="Крепежа на соединение" unit="шт." value={fastenersPerJoint} onChange={setFastenersPerJoint}/>
        </div>
        <p className="material-calculator-result" role="status" aria-live="polite" data-testid={`fastener-result-${projectId}`}>
          {fasteners.status === 'ready' ? `${fasteners.total} шт. по расчёту · ${fasteners.withReserve} шт. с запасом 10%.` : fasteners.status === 'invalid' ? 'Введите положительные целые числа.' : fasteners.status === 'incomplete' ? 'Заполните оба поля.' : 'Введите значения для расчёта.'}
        </p>
      </section>

      {hasSheetMaterial && <section className="material-calculator-card material-sheet-estimate" aria-labelledby={`sheet-calc-${projectId}`}>
        <h4 id={`sheet-calc-${projectId}`}>Прикидка количества листов</h4>
        <p>Размер по умолчанию — 1525 × 1525 мм. Из размеров раскроя берутся только прямоугольные детали, которые помещаются на лист.</p>
        <div className="material-calculator-fields material-calculator-fields-two">
          <InputField id={`sheet-width-${projectId}`} label="Ширина листа" unit="мм" value={sheetWidth} onChange={setSheetWidth}/>
          <InputField id={`sheet-length-${projectId}`} label="Длина листа" unit="мм" value={sheetLength} onChange={setSheetLength}/>
        </div>
        <div className="material-calculator-result" role="status" aria-live="polite" data-testid={`sheet-result-${projectId}`}>
          {sheetEstimate.status === 'unavailable'
            ? <p>В раскрое не удалось найти размеры прямоугольных деталей; по текущим данным листы не оцениваются.</p>
            : sheetEstimate.status === 'invalid'
              ? <p>Укажите положительные размеры листа.</p>
              : sheetEstimate.cannotFit
                ? <p>Как минимум одна деталь больше листа. Проверьте направление раскроя или исходные размеры.</p>
                : <p>Площадь деталей около {sheetEstimate.totalArea.toLocaleString('ru-RU', { maximumFractionDigits:2 })} м²; нижняя оценка — {sheetEstimate.lowerBoundSheets} лист(а/ов) с запасом 10%.</p>}
        </div>
        <p className="material-calculator-caution">Это нижняя оценка по суммарной площади, не карта раскроя и не обещание оптимальной раскладки. Пропил, направление волокон, дефекты и размеры обрезков могут потребовать больше листов — проверьте детали вручную.</p>
      </section>}
    </div>
  </details>;
}
