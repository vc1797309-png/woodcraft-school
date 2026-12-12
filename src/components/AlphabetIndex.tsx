const russianAlphabet = ['А','Б','В','Г','Д','Е','Ё','Ж','З','И','Й','К','Л','М','Н','О','П','Р','С','Т','У','Ф','Х','Ц','Ч','Ш','Щ','Ъ','Ы','Ь','Э','Ю','Я'];

export function AlphabetIndex({
  availableLetters,
  activeLetter,
  onSelect,
}: {
  availableLetters: Set<string>;
  activeLetter: string;
  onSelect: (letter: string) => void;
}) {
  return <nav className="glossary-alphabet" aria-label="Алфавитный указатель">
    {russianAlphabet.map(letter => <button
      type="button"
      key={letter}
      disabled={!availableLetters.has(letter)}
      aria-current={activeLetter === letter ? 'true' : undefined}
      aria-label={`Термины на букву ${letter}`}
      onClick={() => onSelect(letter)}
      data-testid={`glossary-letter-${letter}`}
    >{letter}</button>)}
  </nav>;
}
