import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Copy } from 'lucide-react';
import ClearFab from '@/components/ClearFab';
import useHaptics from '@/hooks/useHaptics';
import useQueryState from '@/hooks/useQueryState';
import { parseDecimal, sanitizeDecimal, selectOnFocus } from '@/lib/numericInput';
import usePersistedState from '@/hooks/usePersistedState';
import useLength from '@/hooks/useLength';
import { IT_TABLE, RANGES, findRangeIndex } from '@/utils/isoMathCalculator';

const GRADE_KEYS = [
  '1', '2', '3', '4', '5', '6',
  '7', '8', '9', '10', '11', '12',
  '13', '14', '15', '16', '17', '18',
] as const;

type GradeKey = (typeof GRADE_KEYS)[number];
type DeviationMode = 'sym' | 'hole' | 'shaft';

const TABLE_GROUPS = [
  { id: '1-6', label: 'IT1–IT6', grades: [1, 2, 3, 4, 5, 6] },
  { id: '7-12', label: 'IT7–IT12', grades: [7, 8, 9, 10, 11, 12] },
  { id: '13-18', label: 'IT13–IT18', grades: [13, 14, 15, 16, 17, 18] },
] as const;

const MM = 25.4;

const fmtMm = (mm: number): string => {
  const scaled = mm * 1000;
  return Math.abs(scaled - Math.round(scaled)) > 0.001 ? mm.toFixed(4) : mm.toFixed(3);
};

const fmtUm = (um: number): string =>
  Number.isInteger(um) ? String(um) : um.toFixed(1);

const fmtValue = (mm: number, isImperial: boolean): string =>
  isImperial ? (mm / MM).toFixed(5) : fmtMm(mm);

const IsoItCalculator = () => {
  const { t } = useTranslation('isoIt');
  const { triggerSuccess, triggerLight } = useHaptics();
  const L = useLength('mm');

  const [nominal, setNominal] = usePersistedState<string>('isoit-nominal', '');
  const [gradeKey, setGradeKey] = useQueryState<GradeKey>('grade', '7', GRADE_KEYS, 'isoit-grade');
  const [mode, setMode] = useQueryState<DeviationMode>('mode', 'sym', ['sym', 'hole', 'shaft'] as const, 'isoit-mode');
  const [tableGroupIdx, setTableGroupIdx] = useState<number>(() => Math.floor((Number(gradeKey) - 1) / 6));
  const [tableInMm, setTableInMm] = useState(false);
  const [copied, setCopied] = useState(false);

  const gradeNum = Number(gradeKey);
  const typed = parseDecimal(nominal);
  const valueMm = typed === null ? null : L.isImperial ? typed * MM : typed;

  const activeRangeIdx = useMemo(
    () => (valueMm !== null && valueMm > 0 ? findRangeIndex(valueMm) : -1),
    [valueMm],
  );

  const itUm = activeRangeIdx >= 0 ? (IT_TABLE[activeRangeIdx]?.[gradeNum - 1] ?? null) : null;
  const itMm = itUm !== null ? itUm / 1000 : null;

  const bounds = useMemo(() => {
    if (valueMm === null || itMm === null || itUm === null) return null;
    if (mode === 'hole') {
      return {
        upperMm: itMm,
        lowerMm: 0,
        upperUm: itUm,
        lowerUm: 0,
        maxMm: valueMm + itMm,
        minMm: valueMm,
      };
    }
    if (mode === 'shaft') {
      return {
        upperMm: 0,
        lowerMm: -itMm,
        upperUm: 0,
        lowerUm: -itUm,
        maxMm: valueMm,
        minMm: valueMm - itMm,
      };
    }
    const halfMm = itMm / 2;
    const halfUm = itUm / 2;
    return {
      upperMm: halfMm,
      lowerMm: -halfMm,
      upperUm: halfUm,
      lowerUm: -halfUm,
      maxMm: valueMm + halfMm,
      minMm: valueMm - halfMm,
    };
  }, [valueMm, itMm, itUm, mode]);

  const deviationLabel = useMemo(() => {
    if (!bounds || itMm === null) return '';
    if (L.isImperial) {
      if (mode === 'sym') return `±${(bounds.upperMm / MM).toFixed(5)} in`;
      if (mode === 'hole') return `+${(bounds.upperMm / MM).toFixed(5)} / 0 in`;
      return `0 / -${(Math.abs(bounds.lowerMm) / MM).toFixed(5)} in`;
    }
    if (mode === 'sym') return `±${fmtMm(bounds.upperMm)} mm`;
    if (mode === 'hole') return `+${fmtMm(bounds.upperMm)} / 0 mm`;
    return `0 / -${fmtMm(Math.abs(bounds.lowerMm))} mm`;
  }, [bounds, itMm, L.isImperial, mode]);

  const deviationUmLabel = useMemo(() => {
    if (!bounds) return '';
    if (L.isImperial) {
      const toUin = (um: number) => Math.round(um * 39.3701 * 10) / 10;
      if (mode === 'sym') return `±${toUin(bounds.upperUm)} µin`;
      if (mode === 'hole') return `+${toUin(bounds.upperUm)} / 0 µin`;
      return `0 / -${toUin(Math.abs(bounds.lowerUm))} µin`;
    }
    if (mode === 'sym') return `±${fmtUm(bounds.upperUm)} µm`;
    if (mode === 'hole') return `+${fmtUm(bounds.upperUm)} / 0 µm`;
    return `0 / -${fmtUm(Math.abs(bounds.lowerUm))} µm`;
  }, [bounds, L.isImperial, mode]);

  const shopText = useMemo(() => {
    if (typed === null || !bounds) return '';
    const rangeStr = `${fmtValue(bounds.minMm, L.isImperial)} – ${fmtValue(bounds.maxMm, L.isImperial)} ${L.unit}`;
    if (mode === 'sym') {
      const dev = L.isImperial ? (bounds.upperMm / MM).toFixed(5) : fmtMm(bounds.upperMm);
      return `${typed} ±${dev} ${L.unit} (${rangeStr})`;
    }
    if (mode === 'hole') {
      const dev = L.isImperial ? (bounds.upperMm / MM).toFixed(5) : fmtMm(bounds.upperMm);
      return `${typed} +${dev}/0 ${L.unit} (${rangeStr})`;
    }
    const dev = L.isImperial ? (Math.abs(bounds.lowerMm) / MM).toFixed(5) : fmtMm(Math.abs(bounds.lowerMm));
    return `${typed} 0/-${dev} ${L.unit} (${rangeStr})`;
  }, [typed, bounds, mode, L.isImperial, L.unit]);

  const handleSelectGrade = (g: GradeKey) => {
    triggerLight();
    setGradeKey(g);
    setTableGroupIdx(Math.floor((Number(g) - 1) / 6));
  };

  const handleCopy = async () => {
    if (!shopText) return;
    try {
      await navigator.clipboard.writeText(shopText);
      triggerSuccess();
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* noop */
    }
  };

  const clear = () => {
    setNominal('');
    setGradeKey('7');
    setMode('sym');
    setTableGroupIdx(1);
    setCopied(false);
  };

  const activeGroup = TABLE_GROUPS[tableGroupIdx] ?? TABLE_GROUPS[1];

  return (
    <>
      <div className="lg:grid lg:grid-cols-[340px_1fr] lg:gap-6 lg:items-start space-y-4 lg:space-y-0">
        <div className="space-y-4 lg:sticky lg:top-4">
          <div className="glass-module">
            <h2 className="text-sm uppercase tracking-wider text-zinc-400 mb-4">{t('title')}</h2>

            <div className="flex flex-col mb-5">
              <label className="block text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wider">
                {t('nominal').replace('(mm)', `(${L.unit})`)}
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={nominal}
                onFocus={selectOnFocus}
                onChange={(e) => setNominal(sanitizeDecimal(e.target.value))}
                placeholder={L.isImperial ? 'e.g. 2.000' : 'np. 50'}
                className="input-field"
              />
            </div>

            <div className="mb-5">
              <span className="block text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wider">
                {t('itGrade')}
              </span>
              <div className="grid grid-cols-6 gap-1.5">
                {GRADE_KEYS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleSelectGrade(g)}
                    className={`py-2 rounded-lg border text-xs font-semibold transition-all ${
                      gradeKey === g
                        ? 'border-cyan-500/60 bg-cyan-500/10 text-cyan-300'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    IT{g}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-5">
              <span className="block text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wider">
                {t('deviationMode')}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['sym', 'hole', 'shaft'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      triggerLight();
                      setMode(m);
                    }}
                    className={`px-2 py-2 rounded-xl border text-left transition-all ${
                      mode === m
                        ? 'border-cyan-500/60 bg-cyan-500/10'
                        : 'border-zinc-800 bg-zinc-900 hover:border-zinc-700'
                    }`}
                  >
                    <span
                      className={`block text-xs font-semibold ${
                        mode === m ? 'text-cyan-300' : 'text-zinc-300'
                      }`}
                    >
                      {t(`modes.${m}.label`)}
                    </span>
                    <span className="block text-[10px] text-zinc-500 leading-tight mt-0.5">
                      {t(`modes.${m}.hint`)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
              {valueMm === null || valueMm <= 0 ? (
                <p className="text-sm text-zinc-500">{t('enterPrompt')}</p>
              ) : activeRangeIdx < 0 || itUm === null || itMm === null || !bounds ? (
                <p className="text-sm text-amber-400">{t('outOfRange')}</p>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-xs uppercase tracking-wider text-zinc-500">
                      {t('toleranceWidth')} (IT{gradeNum})
                    </span>
                    <div className="text-right">
                      <span className="text-xl font-bold text-cyan-400 block">
                        {L.isImperial ? `${(itMm / MM).toFixed(5)} in` : `${fmtMm(itMm)} mm`}
                      </span>
                      <span className="text-xs text-zinc-400">
                        {L.isImperial ? `${Math.round(itUm * 39.3701 * 10) / 10} µin` : `${fmtUm(itUm)} µm`}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between gap-3 pt-2 border-t border-zinc-800/80">
                    <span className="text-xs uppercase tracking-wider text-zinc-500">
                      {t('deviation')}
                    </span>
                    <div className="text-right">
                      <span className="text-base font-bold text-zinc-100 block">{deviationLabel}</span>
                      <span className="text-[11px] text-zinc-500">{deviationUmLabel}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
                      <span className="block text-[11px] uppercase tracking-wider text-zinc-500 mb-1">
                        {t('maxDim')}
                      </span>
                      <span className="text-lg font-bold text-cyan-400">
                        {fmtValue(bounds.maxMm, L.isImperial)} {L.unit}
                      </span>
                    </div>
                    <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
                      <span className="block text-[11px] uppercase tracking-wider text-zinc-500 mb-1">
                        {t('minDim')}
                      </span>
                      <span className="text-lg font-bold text-cyan-400">
                        {fmtValue(bounds.minMm, L.isImperial)} {L.unit}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
                    <div className="min-w-0">
                      <span className="block text-[11px] uppercase tracking-wider text-zinc-500 mb-1">
                        {t('shopNotation')}
                      </span>
                      <span className="block text-sm font-semibold text-zinc-200 break-words">
                        {shopText}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopy}
                      aria-label={t('copy')}
                      className="ml-auto shrink-0 flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-300 transition-colors hover:border-cyan-500/50 hover:text-cyan-300 active:scale-95"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-cyan-400" />
                      )}
                      <span className="hidden sm:inline">{copied ? t('copied') : t('copy')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="glass-module">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="text-sm uppercase tracking-wider text-zinc-400">{t('tableTitle')}</h2>
              <div className="flex items-center gap-2">
                {!L.isImperial && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerLight();
                      setTableInMm((v) => !v);
                    }}
                    className="px-2.5 py-1 rounded-lg border border-zinc-800 bg-zinc-900 text-xs font-semibold text-zinc-300 hover:border-zinc-700 transition-colors"
                  >
                    {tableInMm ? 'mm' : 'µm'}
                  </button>
                )}
                <div className="flex rounded-lg border border-zinc-800 bg-zinc-900 p-0.5">
                  {TABLE_GROUPS.map((grp, idx) => (
                    <button
                      key={grp.id}
                      type="button"
                      onClick={() => {
                        triggerLight();
                        setTableGroupIdx(idx);
                      }}
                      className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                        tableGroupIdx === idx
                          ? 'bg-cyan-500/15 text-cyan-300'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {grp.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto -mx-1 px-1">
              <table className="w-full text-sm border-separate border-spacing-y-1">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wider text-zinc-500">
                    <th className="text-left font-semibold py-1 pr-2">
                      {t('tableRange')} ({L.unit})
                    </th>
                    {activeGroup.grades.map((g) => (
                      <th
                        key={g}
                        onClick={() => handleSelectGrade(String(g) as GradeKey)}
                        className={`text-right font-semibold py-1 px-2 cursor-pointer transition-colors ${
                          g === gradeNum ? 'text-cyan-400' : 'hover:text-zinc-300'
                        }`}
                      >
                        IT{g}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {RANGES.map((range, rIdx) => {
                    const isActive = activeRangeIdx === rIdx;
                    return (
                      <tr
                        key={`${range.above}-${range.upTo}`}
                        className={`transition-all ${
                          isActive ? 'bg-cyan-500/10' : 'bg-zinc-900/40'
                        }`}
                      >
                        <td
                          className={`py-2 pl-2 pr-2 rounded-l-lg whitespace-nowrap border-y border-l ${
                            isActive
                              ? 'border-cyan-500/50 text-cyan-300 font-semibold'
                              : 'border-zinc-800 text-zinc-300'
                          }`}
                        >
                          {L.isImperial
                            ? `> ${(range.above / MM).toFixed(3)} – ${(range.upTo / MM).toFixed(3)}`
                            : `> ${range.above} – ${range.upTo}`}
                        </td>
                        {activeGroup.grades.map((g, cIdx) => {
                          const cellUm = IT_TABLE[rIdx]?.[g - 1] ?? 0;
                          const displayCell = L.isImperial
                            ? (cellUm / 1000 / MM).toFixed(5)
                            : tableInMm
                              ? fmtMm(cellUm / 1000)
                              : fmtUm(cellUm);

                          return (
                            <td
                              key={g}
                              onClick={() => handleSelectGrade(String(g) as GradeKey)}
                              className={`py-2 px-2 text-right tabular-nums border-y cursor-pointer ${
                                cIdx === activeGroup.grades.length - 1 ? 'rounded-r-lg border-r' : ''
                              } ${
                                isActive
                                  ? `border-cyan-500/50 ${
                                      g === gradeNum ? 'text-cyan-300 font-bold' : 'text-zinc-300'
                                    }`
                                  : `border-zinc-800 ${
                                      g === gradeNum ? 'text-zinc-200 font-semibold' : 'text-zinc-500'
                                    }`
                              }`}
                            >
                              {displayCell}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-zinc-500 mt-3 leading-relaxed">{t('note')}</p>
          </div>
        </div>
      </div>

      <ClearFab onClear={clear} />
    </>
  );
};

export default IsoItCalculator;
