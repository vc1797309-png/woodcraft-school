import joineryIllustrationsJson from '../data/joinery-illustrations.json';

export type JointKind = 'butt' | 'lap' | 'dowels' | 'groove' | 'tenon' | 'finger' | 'dovetail';
type Illustration = { src: string; alt: string; caption: string };

const jointIllustrations = joineryIllustrationsJson as Record<JointKind, Illustration>;

export function JoinerySketch({ kind, instance }: { kind: JointKind; instance: 'table' | 'mobile' }) {
  const illustration = jointIllustrations[kind];
  if (!illustration?.src || !illustration.alt || !illustration.caption) {
    throw new Error(`Missing joinery illustration for ${kind}`);
  }

  return <figure className={`joinery-sketch joinery-sketch-${kind}`} data-instance={instance}>
    <img
      className="pencil-artwork"
      src={illustration.src}
      width="1024"
      height="683"
      alt={illustration.alt}
      loading="lazy"
      decoding="async"
    />
    <figcaption>{illustration.caption}</figcaption>
  </figure>;
}
