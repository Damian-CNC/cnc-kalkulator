import type { Din509Type } from '@/data/din509Data';

interface Din509DrawingProps {
  type: Din509Type;
  className?: string;
}

const COLORS = {
  bg: '#09090b',
  contour: '#f4f4f5',
  extLine: '#a1a1aa',
  dim: '#22d3ee',
  hatch: '#52525b',
  title: '#22d3ee',
} as const;

const FONT = 'ui-sans-serif, system-ui, -apple-system, sans-serif';

interface DimArrowProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  both?: boolean;
}

const DimArrow = ({ x1, y1, x2, y2, both = true }: DimArrowProps) => (
  <line
    x1={x1}
    y1={y1}
    x2={x2}
    y2={y2}
    stroke={COLORS.dim}
    strokeWidth={1.6}
    markerStart={both ? 'url(#din509-arrow-start)' : undefined}
    markerEnd="url(#din509-arrow-end)"
  />
);

interface ExtLineProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const ExtLine = ({ x1, y1, x2, y2 }: ExtLineProps) => (
  <line
    x1={x1}
    y1={y1}
    x2={x2}
    y2={y2}
    stroke={COLORS.extLine}
    strokeWidth={1.2}
  />
);

interface DimLabelProps {
  x: number;
  y: number;
  text: string;
  anchor?: 'start' | 'middle' | 'end';
  rotate?: number;
  size?: number;
}

const DimLabel = ({ x, y, text, anchor = 'middle', rotate, size = 18 }: DimLabelProps) => (
  <text
    x={x}
    y={y}
    fill={COLORS.dim}
    fontFamily={FONT}
    fontSize={size}
    fontWeight={600}
    textAnchor={anchor}
    dominantBaseline="central"
    transform={rotate !== undefined ? `rotate(${rotate} ${x} ${y})` : undefined}
  >
    {text}
  </text>
);

const FormEDrawing = () => (
  <>
    {/* Cross-section hatched body */}
    <path
      d="M 85 150 L 145 150 L 145 200 Q 145 256 205 256 L 245 256 L 330 233 L 455 233 L 455 292 L 85 292 Z"
      fill="url(#din509-hatch)"
    />
    {/* Part contour */}
    <path
      d="M 145 150 L 145 200 Q 145 256 205 256 L 245 256 L 330 233 L 455 233"
      fill="none"
      stroke={COLORS.contour}
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* f (horizontal width) */}
    <ExtLine x1={145} y1={150} x2={145} y2={62} />
    <ExtLine x1={330} y1={233} x2={330} y2={62} />
    <DimArrow x1={145} y1={78} x2={330} y2={78} />
    <DimLabel x={237} y={56} text="f" size={20} />

    {/* r (two radius arrows) */}
    <DimArrow x1={192} y1={210} x2={162} y2={239} both={false} />
    <DimLabel x={182} y={196} text="r" />
    <DimArrow x1={255} y1={210} x2={245} y2={252} both={false} />
    <DimLabel x={256} y={196} text="r" />

    {/* t1 (undercut depth) */}
    <ExtLine x1={245} y1={256} x2={365} y2={256} />
    <ExtLine x1={330} y1={233} x2={365} y2={233} />
    <DimArrow x1={352} y1={203} x2={352} y2={232} both={false} />
    <DimArrow x1={352} y1={286} x2={352} y2={257} both={false} />
    <line x1={352} y1={233} x2={352} y2={256} stroke={COLORS.dim} strokeWidth={1.3} />
    <DimLabel x={352} y={302} text="t1" />

    {/* 15° exit angle & z */}
    <line x1={330} y1={233} x2={565} y2={170} stroke={COLORS.dim} strokeWidth={1.5} />
    <ExtLine x1={455} y1={233} x2={570} y2={233} />
    <ExtLine x1={392} y1={216} x2={495} y2={216} />

    {/* z vertical */}
    <DimArrow x1={482} y1={186} x2={482} y2={215} both={false} />
    <DimArrow x1={482} y1={263} x2={482} y2={234} both={false} />
    <line x1={482} y1={216} x2={482} y2={233} stroke={COLORS.dim} strokeWidth={1.3} />
    <DimLabel x={482} y={279} text="z" />

    {/* 15° arc */}
    <path
      d="M 538 179 A 210 210 0 0 1 543 231"
      fill="none"
      stroke={COLORS.dim}
      strokeWidth={1.6}
      markerStart="url(#din509-arrow-start)"
      markerEnd="url(#din509-arrow-end)"
    />
    <DimLabel x={568} y={208} text="15°" rotate={90} />

    {/* d1 */}
    <DimArrow x1={536} y1={326} x2={536} y2={236} both={false} />
    <DimLabel x={516} y={295} text="d1" />
  </>
);

const FormFDrawing = () => (
  <>
    {/* Cross-section hatched body */}
    <path
      d="M 85 52 L 195 52 L 195 148 L 182 225 Q 180 256 212 256 L 298 256 L 372 236 L 455 236 L 455 292 L 85 292 Z"
      fill="url(#din509-hatch)"
    />
    {/* Part contour */}
    <path
      d="M 195 52 L 195 148 L 182 225 Q 180 256 212 256 L 298 256 L 372 236 L 455 236"
      fill="none"
      stroke={COLORS.contour}
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* e2 (upper vertical wall) */}
    <ExtLine x1={195} y1={52} x2={82} y2={52} />
    <ExtLine x1={195} y1={148} x2={82} y2={148} />
    <DimArrow x1={94} y1={54} x2={94} y2={146} />
    <DimLabel x={72} y={100} text="e2" />

    {/* g (recess height) */}
    <ExtLine x1={212} y1={256} x2={82} y2={256} />
    <DimArrow x1={94} y1={150} x2={94} y2={254} />
    <DimLabel x={72} y={202} text="g" />

    {/* t2 (recess depth) */}
    <ExtLine x1={182} y1={225} x2={182} y2={155} />
    <DimArrow x1={152} y1={172} x2={180} y2={172} both={false} />
    <DimArrow x1={224} y1={172} x2={197} y2={172} both={false} />
    <line x1={182} y1={172} x2={195} y2={172} stroke={COLORS.dim} strokeWidth={1.3} />
    <DimLabel x={140} y={172} text="t2" anchor="end" />

    {/* z (top shoulder allowance) */}
    <ExtLine x1={212} y1={52} x2={212} y2={115} />
    <DimArrow x1={162} y1={84} x2={193} y2={84} both={false} />
    <DimArrow x1={244} y1={84} x2={214} y2={84} both={false} />
    <line x1={195} y1={84} x2={212} y2={84} stroke={COLORS.dim} strokeWidth={1.3} />
    <DimLabel x={256} y={84} text="z" anchor="start" />

    {/* f (undercut width) */}
    <ExtLine x1={372} y1={236} x2={372} y2={115} />
    <DimArrow x1={197} y1={134} x2={370} y2={134} />
    <DimLabel x={283} y={114} text="f" size={20} />

    {/* e1 */}
    <ExtLine x1={455} y1={214} x2={455} y2={115} />
    <DimArrow x1={374} y1={134} x2={453} y2={134} />
    <DimLabel x={414} y={114} text="e1" />

    {/* t1 */}
    <ExtLine x1={266} y1={236} x2={372} y2={236} />
    <DimArrow x1={268} y1={206} x2={268} y2={234} both={false} />
    <DimArrow x1={268} y1={286} x2={268} y2={258} both={false} />
    <line x1={268} y1={236} x2={268} y2={256} stroke={COLORS.dim} strokeWidth={1.3} />
    <DimLabel x={246} y={214} text="t1" />

    {/* r */}
    <DimArrow x1={314} y1={216} x2={300} y2={252} both={false} />
    <DimLabel x={319} y={202} text="r" />

    {/* 8° bottom-left angle */}
    <ExtLine x1={195} y1={148} x2={195} y2={315} />
    <ExtLine x1={182} y1={225} x2={166} y2={315} />
    <path
      d="M 171 300 A 150 150 0 0 0 193 302"
      fill="none"
      stroke={COLORS.dim}
      strokeWidth={1.5}
      markerStart="url(#din509-arrow-start)"
      markerEnd="url(#din509-arrow-end)"
    />
    <DimLabel x={148} y={302} text="8°" size={16} />

    {/* 15° exit extension & z right & d1 */}
    <line x1={372} y1={236} x2={565} y2={184} stroke={COLORS.dim} strokeWidth={1.5} />
    <ExtLine x1={455} y1={236} x2={570} y2={236} />
    <ExtLine x1={415} y1={224} x2={528} y2={224} />

    {/* z right */}
    <DimArrow x1={514} y1={194} x2={514} y2={222} both={false} />
    <DimArrow x1={514} y1={266} x2={514} y2={238} both={false} />
    <line x1={514} y1={224} x2={514} y2={236} stroke={COLORS.dim} strokeWidth={1.3} />
    <DimLabel x={514} y={282} text="z" />

    {/* d1 */}
    <DimArrow x1={556} y1={326} x2={556} y2={239} both={false} />
    <DimLabel x={536} y={295} text="d1" />
  </>
);

const FormGDrawing = () => (
  <>
    {/* Cross-section hatched body */}
    <path
      d="M 85 52 L 208 52 L 208 148 L 186 214 Q 178 242 204 254 Q 218 260 236 254 L 304 234 L 445 234 L 445 292 L 85 292 Z"
      fill="url(#din509-hatch)"
    />
    {/* Part contour */}
    <path
      d="M 208 52 L 208 148 L 186 214 Q 178 242 204 254 Q 218 260 236 254 L 304 234 L 445 234"
      fill="none"
      stroke={COLORS.contour}
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* g (recess height) */}
    <ExtLine x1={208} y1={148} x2={82} y2={148} />
    <ExtLine x1={216} y1={257} x2={82} y2={257} />
    <DimArrow x1={96} y1={150} x2={96} y2={255} />
    <DimLabel x={74} y={203} text="g" />

    {/* t2 (recess depth) */}
    <ExtLine x1={182} y1={228} x2={182} y2={100} />
    <DimArrow x1={152} y1={118} x2={180} y2={118} both={false} />
    <DimArrow x1={236} y1={118} x2={210} y2={118} both={false} />
    <line x1={182} y1={118} x2={208} y2={118} stroke={COLORS.dim} strokeWidth={1.3} />
    <DimLabel x={140} y={118} text="t2" anchor="end" />

    {/* z (top shoulder allowance) */}
    <ExtLine x1={224} y1={52} x2={224} y2={106} />
    <DimArrow x1={174} y1={72} x2={206} y2={72} both={false} />
    <DimArrow x1={256} y1={72} x2={226} y2={72} both={false} />
    <line x1={208} y1={72} x2={224} y2={72} stroke={COLORS.dim} strokeWidth={1.3} />
    <DimLabel x={268} y={72} text="z" anchor="start" />

    {/* f (undercut width) */}
    <ExtLine x1={304} y1={234} x2={304} y2={125} />
    <DimArrow x1={210} y1={140} x2={302} y2={140} />
    <DimLabel x={256} y={120} text="f" size={20} />

    {/* r */}
    <DimArrow x1={232} y1={208} x2={198} y2={244} both={false} />
    <DimLabel x={238} y={194} text="r" />

    {/* t1 */}
    <ExtLine x1={216} y1={257} x2={364} y2={257} />
    <ExtLine x1={304} y1={234} x2={364} y2={234} />
    <DimArrow x1={350} y1={204} x2={350} y2={232} both={false} />
    <DimArrow x1={350} y1={286} x2={350} y2={258} both={false} />
    <line x1={350} y1={234} x2={350} y2={257} stroke={COLORS.dim} strokeWidth={1.3} />
    <DimLabel x={350} y={302} text="t1" />

    {/* 55° angle */}
    <line x1={304} y1={234} x2={545} y2={158} stroke={COLORS.dim} strokeWidth={1.5} />
    <path
      d="M 244 96 A 145 145 0 0 1 384 206"
      fill="none"
      stroke={COLORS.dim}
      strokeWidth={1.6}
      markerStart="url(#din509-arrow-start)"
      markerEnd="url(#din509-arrow-end)"
    />
    <DimLabel x={346} y={122} text="55°" />

    {/* 17,5° exit angle & z right & d1 */}
    <ExtLine x1={445} y1={234} x2={570} y2={234} />
    <ExtLine x1={392} y1={220} x2={514} y2={220} />

    {/* z right */}
    <DimArrow x1={500} y1={190} x2={500} y2={218} both={false} />
    <DimArrow x1={500} y1={264} x2={500} y2={236} both={false} />
    <line x1={500} y1={220} x2={500} y2={234} stroke={COLORS.dim} strokeWidth={1.3} />
    <DimLabel x={500} y={280} text="z" />

    {/* 17,5° arc */}
    <path
      d="M 526 167 A 185 185 0 0 1 533 232"
      fill="none"
      stroke={COLORS.dim}
      strokeWidth={1.6}
      markerStart="url(#din509-arrow-start)"
      markerEnd="url(#din509-arrow-end)"
    />
    <DimLabel x={562} y={202} text="17,5°" rotate={90} />

    {/* d1 */}
    <DimArrow x1={550} y1={326} x2={550} y2={237} both={false} />
    <DimLabel x={530} y={295} text="d1" />
  </>
);

const FormHDrawing = () => (
  <>
    {/* Cross-section hatched body */}
    <path
      d="M 85 52 L 204 52 L 204 148 L 180 218 Q 174 246 202 256 Q 216 260 232 255 L 298 236 L 445 236 L 445 292 L 85 292 Z"
      fill="url(#din509-hatch)"
    />
    {/* Part contour */}
    <path
      d="M 204 52 L 204 148 L 180 218 Q 174 246 202 256 Q 216 260 232 255 L 298 236 L 445 236"
      fill="none"
      stroke={COLORS.contour}
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* g (recess height) */}
    <ExtLine x1={204} y1={148} x2={82} y2={148} />
    <ExtLine x1={212} y1={258} x2={82} y2={258} />
    <DimArrow x1={96} y1={150} x2={96} y2={256} />
    <DimLabel x={74} y={203} text="g" />

    {/* t2 (recess depth) */}
    <ExtLine x1={178} y1={228} x2={178} y2={100} />
    <DimArrow x1={148} y1={118} x2={176} y2={118} both={false} />
    <DimArrow x1={232} y1={118} x2={206} y2={118} both={false} />
    <line x1={178} y1={118} x2={204} y2={118} stroke={COLORS.dim} strokeWidth={1.3} />
    <DimLabel x={136} y={118} text="t2" anchor="end" />

    {/* z (top shoulder allowance) */}
    <ExtLine x1={220} y1={52} x2={220} y2={106} />
    <DimArrow x1={170} y1={72} x2={202} y2={72} both={false} />
    <DimArrow x1={252} y1={72} x2={222} y2={72} both={false} />
    <line x1={204} y1={72} x2={220} y2={72} stroke={COLORS.dim} strokeWidth={1.3} />
    <DimLabel x={264} y={72} text="z" anchor="start" />

    {/* f (undercut width) */}
    <ExtLine x1={298} y1={236} x2={298} y2={125} />
    <DimArrow x1={206} y1={140} x2={296} y2={140} />
    <DimLabel x={252} y={120} text="f" size={20} />

    {/* r */}
    <DimArrow x1={228} y1={210} x2={194} y2={244} both={false} />
    <DimLabel x={234} y={196} text="r" />

    {/* t1 */}
    <ExtLine x1={212} y1={258} x2={364} y2={258} />
    <ExtLine x1={298} y1={236} x2={364} y2={236} />
    <DimArrow x1={350} y1={206} x2={350} y2={234} both={false} />
    <DimArrow x1={350} y1={286} x2={350} y2={259} both={false} />
    <line x1={350} y1={236} x2={350} y2={258} stroke={COLORS.dim} strokeWidth={1.3} />
    <DimLabel x={350} y={302} text="t1" />

    {/* 60° angle */}
    <line x1={298} y1={236} x2={545} y2={170} stroke={COLORS.dim} strokeWidth={1.5} />
    <path
      d="M 240 96 A 145 145 0 0 1 384 210"
      fill="none"
      stroke={COLORS.dim}
      strokeWidth={1.6}
      markerStart="url(#din509-arrow-start)"
      markerEnd="url(#din509-arrow-end)"
    />
    <DimLabel x={346} y={122} text="60°" />

    {/* 15,0° exit angle & z right & d1 */}
    <ExtLine x1={445} y1={236} x2={570} y2={236} />
    <ExtLine x1={392} y1={222} x2={514} y2={222} />

    {/* z right */}
    <DimArrow x1={500} y1={192} x2={500} y2={220} both={false} />
    <DimArrow x1={500} y1={266} x2={500} y2={238} both={false} />
    <line x1={500} y1={222} x2={500} y2={236} stroke={COLORS.dim} strokeWidth={1.3} />
    <DimLabel x={500} y={282} text="z" />

    {/* 15,0° arc */}
    <path
      d="M 526 177 A 185 185 0 0 1 533 234"
      fill="none"
      stroke={COLORS.dim}
      strokeWidth={1.6}
      markerStart="url(#din509-arrow-start)"
      markerEnd="url(#din509-arrow-end)"
    />
    <DimLabel x={562} y={208} text="15,0°" rotate={90} />

    {/* d1 */}
    <DimArrow x1={550} y1={326} x2={550} y2={239} both={false} />
    <DimLabel x={530} y={295} text="d1" />
  </>
);

const FORM_COMPONENTS: Record<Din509Type, () => JSX.Element> = {
  E: FormEDrawing,
  F: FormFDrawing,
  G: FormGDrawing,
  H: FormHDrawing,
};

const Din509Drawing = ({ type, className = '' }: Din509DrawingProps) => {
  const Form = FORM_COMPONENTS[type];
  return (
    <svg
      viewBox="0 0 640 350"
      className={`w-full h-auto max-h-64 select-none ${className}`}
      role="img"
      aria-label={`DIN 509 Form ${type}`}
    >
      <defs>
        <pattern
          id="din509-hatch"
          width="14"
          height="14"
          patternTransform="rotate(45 0 0)"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="14"
            stroke={COLORS.hatch}
            strokeWidth="1.2"
          />
        </pattern>
        <marker
          id="din509-arrow-end"
          viewBox="0 0 10 8"
          refX="9"
          refY="4"
          markerWidth="7"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 0.8 L 10 4 L 0 7.2 z" fill={COLORS.dim} />
        </marker>
        <marker
          id="din509-arrow-start"
          viewBox="0 0 10 8"
          refX="1"
          refY="4"
          markerWidth="7"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 10 0.8 L 0 4 L 10 7.2 z" fill={COLORS.dim} />
        </marker>
      </defs>

      <rect width="640" height="350" rx="12" fill={COLORS.bg} />

      <text
        x="596"
        y="46"
        fill={COLORS.title}
        fontFamily={FONT}
        fontSize="26"
        fontWeight="700"
        textAnchor="end"
      >
        Form {type}
      </text>

      <Form />
    </svg>
  );
};

export default Din509Drawing;
