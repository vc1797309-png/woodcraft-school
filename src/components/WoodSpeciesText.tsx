import './wood-species-text.css';

const species = [
  { id: 'pine', roots: ['сосн'] },
  { id: 'spruce', roots: ['ел'] },
  { id: 'larch', roots: ['лиственниц'] },
  { id: 'birch', roots: ['берез'] },
  { id: 'oak', roots: ['дуб'] },
  { id: 'ash', roots: ['ясен'] },
  { id: 'beech', roots: ['бук'] },
  { id: 'alder', roots: ['ольх'] },
  { id: 'maple', roots: ['клен'] },
  { id: 'linden', roots: ['лип'] },
  { id: 'walnut', roots: ['орех'] },
  { id: 'cherry', roots: ['вишн'] },
  { id: 'elm', roots: ['вяз'] },
  { id: 'aspen', roots: ['осин'] },
  { id: 'fir', roots: ['пихт'] },
  { id: 'cedar', roots: ['кедр'] },
  { id: 'hornbeam', roots: ['граб'] },
  { id: 'apple', roots: ['яблон'] },
  { id: 'rowan', roots: ['рябин'] },
  { id: 'karelian_birch', roots: ['карельск'] },
] as const;

export function woodSpeciesId(name: string): string {
  const entry = species.find(item => item.roots.some(root => name.toLocaleLowerCase('ru-RU').replaceAll('ё', 'е').startsWith(root)));
  if (!entry) throw new Error(`Unknown wood species: ${name}`);
  return `wood-species-${entry.id}`;
}

function speciesForWord(word: string) {
  const normalized = word.toLocaleLowerCase('ru-RU').replaceAll('ё', 'е');
  return species.find(item => item.roots.some(root => normalized.startsWith(root)));
}

export function WoodSpeciesText({ text, speciesIds }: { text: string; speciesIds: string[] }) {
  const allowedSpecies = new Set(speciesIds);
  const tokens = text.match(/[\p{L}Ёё]+|[^\p{L}Ёё]+/gu) ?? [text];
  return <>{tokens.map((token, index) => {
    const entry = /^[\p{L}Ёё]+$/u.test(token) ? speciesForWord(token) : undefined;
    return entry && allowedSpecies.has(entry.id)
      ? <a className="wood-species-inline-link" href={`/knowledge#wood-species-${entry.id}`} key={`${token}-${index}`}>{token}</a>
      : <span key={`${token}-${index}`}>{token}</span>;
  })}</>;
}
