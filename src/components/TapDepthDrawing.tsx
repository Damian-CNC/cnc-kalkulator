interface TapDepthDrawingProps {
  isThrough: boolean;
  unit: string;
  tLabel: string;
  chamferLabel: string;
  zSafeLabel: string;
  drillLabel?: string;
}

const COLORS = {
  bg: '#09090b',
  contour: '#f4f4f5',
  thread: '#38bdf8',
  dim: '#22d3ee',
  safe: '#34d399',
  extLine: '#a1a1aa',
  hatch: '#3f3f46',
  muted: '#71717a',
} as const;

const FONT = 'ui-sans-serif, system-ui, -apple-system, sans-serif';

const TapDepthDrawing = ({
  isThrough,
  tLabel,
  chamferLabel,
  zSafeLabel,
  drillLabel,
}: TapDepthDrawingProps) => {
  return (
    <svg
      viewBox="0 0 640 310"
      className="w-full h-auto max-h-60 select-none"
      role="img"
      aria-label="Tap depth schematic"
    >
      <defs>
        <pattern
          id="tap-depth-hatch"
          width="12"
          height="12"
          patternTransform="rotate(45 0 0)"
          patternUnits="userSpaceOnUse"
        >
          <line x1="0" y1="0" x2="0" y2="12" stroke={COLORS.hatch} strokeWidth="1.2" />
        </pattern>
        <marker
          id="td-arrow-end"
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
          id="td-arrow-start"
          viewBox="0 0 10 8"
          refX="1"
          refY="4"
          markerWidth="7"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 10 0.8 L 0 4 L 10 7.2 z" fill={COLORS.dim} />
        </marker>
        <marker
          id="td-safe-end"
          viewBox="0 0 10 8"
          refX="9"
          refY="4"
          markerWidth="7"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 0.8 L 10 4 L 0 7.2 z" fill={COLORS.safe} />
        </marker>
        <marker
          id="td-safe-start"
          viewBox="0 0 10 8"
          refX="1"
          refY="4"
          markerWidth="7"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 10 0.8 L 0 4 L 10 7.2 z" fill={COLORS.safe} />
        </marker>
      </defs>

      <rect width="640" height="310" rx="12" fill={COLORS.bg} />

      {/* Centerline */}
      <line
        x1="280"
        y1="14"
        x2="280"
        y2="296"
        stroke={COLORS.muted}
        strokeWidth="1"
        strokeDasharray="8 4 2 4"
      />

      {isThrough ? (
        <>
          {/* Left & Right hatched plate walls */}
          <rect x="100" y="55" width="130" height="125" fill="url(#tap-depth-hatch)" />
          <rect x="330" y="55" width="130" height="125" fill="url(#tap-depth-hatch)" />
          <path
            d="M 100 55 L 230 55 L 230 180 L 100 180 M 460 55 L 330 55 L 330 180 L 460 180"
            fill="none"
            stroke={COLORS.contour}
            strokeWidth="2.4"
          />

          {/* Tap body + chamfer extending below bottom edge */}
          <path
            d="M 234 22 L 326 22 L 326 180 L 304 248 L 256 248 L 234 180 Z"
            fill="#18181b"
            fillOpacity="0.85"
            stroke={COLORS.thread}
            strokeWidth="2"
          />
          {/* Thread teeth */}
          <path
            d="M 234 70 L 226 76 L 234 82 L 226 88 L 234 94 L 226 100 L 234 106 L 226 112 L 234 118 L 226 124 L 234 130 L 226 136 L 234 142 L 226 148 L 234 154 L 226 160 L 234 166 L 226 172 L 234 178"
            fill="none"
            stroke={COLORS.thread}
            strokeWidth="1.6"
          />
          <path
            d="M 326 70 L 334 76 L 326 82 L 334 88 L 326 94 L 334 100 L 326 106 L 334 112 L 326 118 L 334 124 L 326 130 L 334 136 L 326 142 L 334 148 L 326 154 L 334 160 L 326 166 L 334 172 L 326 178"
            fill="none"
            stroke={COLORS.thread}
            strokeWidth="1.6"
          />

          {/* Dimension: t (wall thickness / required full thread) */}
          <line x1="100" y1="55" x2="66" y2="55" stroke={COLORS.extLine} strokeWidth="1.2" />
          <line x1="100" y1="180" x2="66" y2="180" stroke={COLORS.extLine} strokeWidth="1.2" />
          <line
            x1="80"
            y1="57"
            x2="80"
            y2="178"
            stroke={COLORS.dim}
            strokeWidth="1.6"
            markerStart="url(#td-arrow-start)"
            markerEnd="url(#td-arrow-end)"
          />
          <text x="68" y="118" fill={COLORS.dim} fontFamily={FONT} fontSize="14" fontWeight="600" textAnchor="end">
            {tLabel}
          </text>

          {/* Dimension: chamfer lead */}
          <line x1="330" y1="180" x2="495" y2="180" stroke={COLORS.extLine} strokeWidth="1.2" />
          <line x1="304" y1="248" x2="555" y2="248" stroke={COLORS.extLine} strokeWidth="1.2" />
          <line
            x1="482"
            y1="182"
            x2="482"
            y2="246"
            stroke={COLORS.dim}
            strokeWidth="1.6"
            markerStart="url(#td-arrow-start)"
            markerEnd="url(#td-arrow-end)"
          />
          <text x="492" y="219" fill={COLORS.dim} fontFamily={FONT} fontSize="14" fontWeight="600" textAnchor="start">
            {chamferLabel}
          </text>

          {/* Dimension: Z_min total */}
          <line x1="460" y1="55" x2="555" y2="55" stroke={COLORS.extLine} strokeWidth="1.2" />
          <line
            x1="542"
            y1="57"
            x2="542"
            y2="246"
            stroke={COLORS.safe}
            strokeWidth="1.8"
            markerStart="url(#td-safe-start)"
            markerEnd="url(#td-safe-end)"
          />
          <text x="552" y="152" fill={COLORS.safe} fontFamily={FONT} fontSize="15" fontWeight="700" textAnchor="start">
            {zSafeLabel}
          </text>
        </>
      ) : (
        <>
          {/* Blind hole cross-section */}
          <path
            d="M 100 50 L 230 50 L 230 244 L 280 272 L 330 244 L 330 50 L 460 50 L 460 288 L 100 288 Z"
            fill="url(#tap-depth-hatch)"
          />
          <path
            d="M 100 50 L 230 50 L 230 244 L 280 272 L 330 244 L 330 50 L 460 50"
            fill="none"
            stroke={COLORS.contour}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {/* Tap body + chamfer */}
          <path
            d="M 234 18 L 326 18 L 326 172 L 304 226 L 256 226 L 234 172 Z"
            fill="#18181b"
            fillOpacity="0.85"
            stroke={COLORS.thread}
            strokeWidth="2"
          />
          {/* Thread teeth */}
          <path
            d="M 234 64 L 226 70 L 234 76 L 226 82 L 234 88 L 226 94 L 234 100 L 226 106 L 234 112 L 226 118 L 234 124 L 226 130 L 234 136 L 226 142 L 234 148 L 226 154 L 234 160 L 226 166 L 234 172"
            fill="none"
            stroke={COLORS.thread}
            strokeWidth="1.6"
          />
          <path
            d="M 326 64 L 334 70 L 326 76 L 334 82 L 326 88 L 334 94 L 326 100 L 334 106 L 326 112 L 334 118 L 326 124 L 334 130 L 326 136 L 334 142 L 326 148 L 334 154 L 326 160 L 334 166 L 326 172"
            fill="none"
            stroke={COLORS.thread}
            strokeWidth="1.6"
          />

          {/* Dimension: t (required full thread depth) */}
          <line x1="100" y1="50" x2="66" y2="50" stroke={COLORS.extLine} strokeWidth="1.2" />
          <line x1="234" y1="172" x2="66" y2="172" stroke={COLORS.extLine} strokeWidth="1.2" />
          <line
            x1="80"
            y1="52"
            x2="80"
            y2="170"
            stroke={COLORS.dim}
            strokeWidth="1.6"
            markerStart="url(#td-arrow-start)"
            markerEnd="url(#td-arrow-end)"
          />
          <text x="68" y="114" fill={COLORS.dim} fontFamily={FONT} fontSize="14" fontWeight="600" textAnchor="end">
            {tLabel}
          </text>

          {/* Dimension: chamfer lead */}
          <line x1="326" y1="172" x2="495" y2="172" stroke={COLORS.extLine} strokeWidth="1.2" />
          <line x1="304" y1="226" x2="555" y2="226" stroke={COLORS.extLine} strokeWidth="1.2" />
          <line
            x1="482"
            y1="174"
            x2="482"
            y2="224"
            stroke={COLORS.dim}
            strokeWidth="1.6"
            markerStart="url(#td-arrow-start)"
            markerEnd="url(#td-arrow-end)"
          />
          <text x="492" y="203" fill={COLORS.dim} fontFamily={FONT} fontSize="14" fontWeight="600" textAnchor="start">
            {chamferLabel}
          </text>

          {/* Dimension: Z_min */}
          <line x1="460" y1="50" x2="555" y2="50" stroke={COLORS.extLine} strokeWidth="1.2" />
          <line
            x1="542"
            y1="52"
            x2="542"
            y2="224"
            stroke={COLORS.safe}
            strokeWidth="1.8"
            markerStart="url(#td-safe-start)"
            markerEnd="url(#td-safe-end)"
          />
          <text x="552" y="140" fill={COLORS.safe} fontFamily={FONT} fontSize="15" fontWeight="700" textAnchor="start">
            {zSafeLabel}
          </text>

          {/* Dimension: L_drill (total depth including 118° drill cone) */}
          {drillLabel && (
            <>
              <line x1="280" y1="272" x2="495" y2="272" stroke={COLORS.extLine} strokeWidth="1.2" />
              <line
                x1="482"
                y1="52"
                x2="482"
                y2="270"
                stroke={COLORS.extLine}
                strokeWidth="1.3"
                strokeDasharray="4 3"
              />
              <text x="492" y="272" fill={COLORS.extLine} fontFamily={FONT} fontSize="13" fontWeight="600" textAnchor="start" dominantBaseline="central">
                {drillLabel}
              </text>
            </>
          )}
        </>
      )}
    </svg>
  );
};

export default TapDepthDrawing;
