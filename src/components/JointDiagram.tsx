type DiagramType = 'mortise-tenon' | 'tenon' | 'mortise' | 'shoulder' | 'tongue-groove' | 'finger-joint' | 'half-lap' | 'dovetail';

// Replace a preset’s SVG paths below with an authored illustration when a technical drawing is available.
const captions: Record<DiagramType, string> = {
  'mortise-tenon': 'Шип входит в гнездо',
  tenon: 'Выступ на конце детали',
  mortise: 'Гнездо принимает шип',
  shoulder: 'Заплечик задаёт примыкание',
  'tongue-groove': 'Шпунт входит в паз',
  'finger-joint': 'Чередующиеся пальцы',
  'half-lap': 'Выборка на половину толщины',
  dovetail: 'Расширенный шип удерживает стык',
};
const partLabels: Record<DiagramType, [string, string]> = {
  'mortise-tenon':['шип','паз'],
  tenon:['шип','деталь'],
  mortise:['проушина','паз'],
  shoulder:['заплечик','плечо детали'],
  'tongue-groove':['шпунт','паз'],
  'finger-joint':['гребёнка','ответная деталь'],
  'half-lap':['выборка','ответная деталь'],
  dovetail:['ласточкин хвост','впадина'],
};

export function JointDiagram({ type, title }: { type: DiagramType; title: string }) {
  const common = { stroke: 'currentColor', strokeWidth: 2.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const timber = '#c99a62';
  const shadow = '#8e6746';

  return <figure className="joint-diagram">
    <svg viewBox="0 0 220 116" role="img" aria-label={`Схема соединения «${title}»: ${captions[type]}`}>
      <defs><pattern id={`grain-${type}`} width="18" height="12" patternUnits="userSpaceOnUse"><path d="M1 6c4-4 8 4 15 0" fill="none" stroke={shadow} strokeOpacity=".38" strokeWidth=".8"/></pattern></defs>
      {type === 'mortise-tenon' && <>
        <path d="M20 27h78v20h22v22H98v9H20z" fill={timber} {...common}/><path d="M120 41h80v42h-80z" fill={timber} {...common}/><path d="M120 47h-22v22h22" fill="url(#grain-mortise-tenon)" stroke={shadow} strokeDasharray="3 3"/>
        <path d="M32 31h54v44M132 47h36" fill="none" stroke={shadow} strokeOpacity=".55"/>
      </>}
      {type === 'tenon' && <>
        <path d="M24 22h78v22h22v32h-22v8H24z" fill={timber} {...common}/><path d="M34 27h55M34 76h55" stroke={shadow} strokeOpacity=".55"/>
        <path d="M124 35v39" stroke={shadow} strokeDasharray="3 3"/><path d="M142 36v38" stroke={shadow} strokeWidth="1"/>
      </>}
      {type === 'mortise' && <>
        <path d="M28 22h164v60H28z" fill={timber} {...common}/><path d="M91 22v17h38V22M91 82V65h38v17" fill="#f2efe6" stroke={shadow} strokeWidth="2"/>
        <path d="M38 30h43M139 73h42" stroke={shadow} strokeOpacity=".55"/>
      </>}
      {type === 'shoulder' && <>
        <path d="M25 24h74v20h29v38H25z" fill={timber} {...common}/><path d="M99 44v38M25 44h74" stroke={shadow} strokeWidth="2.5"/><path d="M148 43h40M148 49v25" stroke={shadow} strokeDasharray="3 3"/>
        <path d="M36 31h47M37 71h48" stroke={shadow} strokeOpacity=".48"/>
      </>}
      {type === 'tongue-groove' && <>
        <path d="M22 26h76v18h20V26h80v53h-80V61H98v18H22z" fill={timber} {...common}/>
        <path d="M98 44v17M118 44v17" stroke={shadow} strokeWidth="2"/><path d="M32 34h52M130 71h53" stroke={shadow} strokeOpacity=".5"/>
      </>}
      {type === 'finger-joint' && <>
        <path d="M26 23h52v20h22V23h22v20h22V23h50v58h-50V61h-22v20h-22V61H78v20H26z" fill={timber} {...common}/>
        <path d="M78 43v18m22-18v18m22-18v18m22-18v18" stroke={shadow} strokeWidth="2"/><path d="M34 31h32M153 72h34" stroke={shadow} strokeOpacity=".5"/>
      </>}
      {type === 'half-lap' && <>
        <path d="M24 26h77v20h95v36h-77V62H24z" fill={timber} {...common}/><path d="M101 46v16M119 62v20" stroke={shadow} strokeWidth="2"/>
        <path d="M34 34h55M135 71h47" stroke={shadow} strokeOpacity=".52"/>
      </>}
      {type === 'dovetail' && <>
        <path d="M24 25h77v15h14l-8 12 8 12h-14v15H24z" fill={timber} {...common}/>
        <path d="M115 40h14V25h67v54h-67V64h-14l8-12z" fill={timber} {...common}/>
        <path d="M34 32h53M140 70h44" stroke={shadow} strokeOpacity=".55"/>
      </>}
      <path d="M84 12h48m-8-5 8 5-8 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M17 91h186" fill="none" stroke="currentColor" strokeOpacity=".45" strokeWidth="1"/>
      <text x="58" y="108" textAnchor="middle" fill="currentColor" fontSize="7">{partLabels[type][0]}</text>
      <text x="162" y="108" textAnchor="middle" fill="currentColor" fontSize="7">{partLabels[type][1]}</text>
    </svg>
    <figcaption>{captions[type]}</figcaption>
  </figure>;
}
