import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Copy } from 'lucide-react';
import PageLayout from '@/components/PageLayout';
import ClearFab from '@/components/ClearFab';
import TapDepthDrawing from '@/components/TapDepthDrawing';
import useHaptics from '@/hooks/useHaptics';
import useLength from '@/hooks/useLength';
import usePersistedState from '@/hooks/usePersistedState';
import useQueryState from '@/hooks/useQueryState';
import { parseDecimal, sanitizeDecimal, selectOnFocus } from '@/lib/numericInput';

type TapForm = 'B' | 'C' | 'E' | 'custom';

const TAP_FORMS: readonly TapForm[] = ['B', 'C', 'E', 'custom'] as const;

const FORM_SPECS: Record<Exclude<TapForm, 'custom'>, { minTurns: number; maxTurns: number }> = {
  B: { minTurns: 3.5, maxTurns: 5.0 }, // Przelotowy (Spiral point)
  C: { minTurns: 2.0, maxTurns: 3.0 }, // Nieprzelotowy (Spiral flute)
  E: { minTurns: 1.5, maxTurns: 2.0 }, // Krótki nakrój
};

const QUICK_THREADS = [
  { label: 'M3', pitch: 0.5 },
  { label: 'M4', pitch: 0.7 },
  { label: 'M5', pitch: 0.8 },
  { label: 'M6', pitch: 1.0 },
  { label: 'M8', pitch: 1.25 },
  { label: 'M10', pitch: 1.5 },
  { label: 'M12', pitch: 1.75 },
  { label: 'M14', pitch: 2.0 },
  { label: 'M16', pitch: 2.0 },
  { label: 'M20', pitch: 2.5 },
  { label: 'M24', pitch: 3.0 },
] as const;

const MM = 25.4;

const TapDepthPage = () => {
  const { t } = useTranslation('tapDepth');
  const { triggerLight, triggerSuccess } = useHaptics();
  const L = useLength('mm');

  const [form, setForm] = useQueryState<TapForm>('form', 'C', TAP_FORMS, 'tapdepth-form');
  const [pitchInput, setPitchInput] = usePersistedState<string>('tapdepth-pitch', '1.5');
  const [depthInput, setDepthInput] = usePersistedState<string>('tapdepth-depth', '');
  const [customTurnsInput, setCustomTurnsInput] = usePersistedState<string>('tapdepth-turns', '3');
  const [clearanceInput, setClearanceInput] = usePersistedState<string>('tapdepth-clearance', '2');
  const [copied, setCopied] = useState(false);

  const isThrough = form === 'B';

  const pitchTyped = parseDecimal(pitchInput);
  const depthTyped = parseDecimal(depthInput);
  const customTurnsTyped = parseDecimal(customTurnsInput);
  const clearanceTyped = parseDecimal(clearanceInput);

  const pitchMm = pitchTyped === null ? null : L.isImperial ? pitchTyped * MM : pitchTyped;
  const depthMm = depthTyped === null ? null : L.isImperial ? depthTyped * MM : depthTyped;
  const clearanceMm =
    clearanceTyped === null || clearanceTyped < 0
      ? 0
      : L.isImperial
        ? clearanceTyped * MM
        : clearanceTyped;

  const turns = useMemo(() => {
    if (form === 'custom') {
      const n = customTurnsTyped !== null && customTurnsTyped > 0 ? customTurnsTyped : 0;
      return { min: n, max: n };
    }
    const spec = FORM_SPECS[form];
    return { min: spec.minTurns, max: spec.maxTurns };
  }, [form, customTurnsTyped]);

  const calc = useMemo(() => {
    if (pitchMm === null || pitchMm <= 0 || depthMm === null || depthMm <= 0 || turns.max <= 0) {
      return null;
    }
    const chamferMinMm = turns.min * pitchMm;
    const chamferMaxMm = turns.max * pitchMm;
    const zMinMm = depthMm + chamferMinMm;
    const zSafeMm = depthMm + chamferMaxMm;
    const drillMinMm = !isThrough ? zSafeMm + clearanceMm : null;

    return {
      chamferMinMm,
      chamferMaxMm,
      zMinMm,
      zSafeMm,
      drillMinMm,
    };
  }, [pitchMm, depthMm, turns, isThrough, clearanceMm]);

  const fmt = (mm: number) => (L.isImperial ? (mm / MM).toFixed(4) : mm.toFixed(2));

  const copyText = calc ? `Z = ${fmt(calc.zSafeMm)} ${L.unit}` : '';

  const handleCopy = async () => {
    if (!copyText) return;
    try {
      await navigator.clipboard.writeText(copyText);
      triggerSuccess();
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* noop */
    }
  };

  const clear = () => {
    setForm('C');
    setPitchInput(L.isImperial ? (1.5 / MM).toFixed(4) : '1.5');
    setDepthInput('');
    setCustomTurnsInput('3');
    setClearanceInput(L.isImperial ? (2 / MM).toFixed(3) : '2');
    setCopied(false);
  };

  const tLabel = depthMm && depthMm > 0 ? `t = ${fmt(depthMm)} ${L.unit}` : 't';
  const chamferLabel = calc
    ? turns.min === turns.max
      ? `${fmt(calc.chamferMaxMm)} ${L.unit}`
      : `${fmt(calc.chamferMinMm)}–${fmt(calc.chamferMaxMm)} ${L.unit}`
    : `${turns.min === turns.max ? turns.max : `${turns.min}–${turns.max}`}×P`;
  const zSafeLabel = calc ? `Z ≥ ${fmt(calc.zSafeMm)} ${L.unit}` : 'Z min';
  const drillLabel =
    !isThrough && calc?.drillMinMm ? `L ≥ ${fmt(calc.drillMinMm)} ${L.unit}` : undefined;

  return (
    <PageLayout title={t('shortTitle')} compactBottom wideDesktop>
      <div className="lg:grid lg:grid-cols-[340px_1fr] lg:gap-6 lg:items-start space-y-4 lg:space-y-0">
        {/* Left Column: Inputs */}
        <div className="space-y-4 lg:sticky lg:top-4">
          <div className="glass-module space-y-4">
            <h2 className="text-sm uppercase tracking-wider text-zinc-400">{t('title')}</h2>

            {/* Tap / Hole Form */}
            <div>
              <span className="block text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wider">
                {t('tapType')}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {TAP_FORMS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => {
                      triggerLight();
                      setForm(f);
                    }}
                    className={`px-3 py-2.5 rounded-xl border text-left transition-all ${
                      form === f
                        ? 'border-cyan-500/60 bg-cyan-500/10'
                        : 'border-zinc-800 bg-zinc-900 hover:border-zinc-700'
                    }`}
                  >
                    <span
                      className={`block text-xs font-semibold ${
                        form === f ? 'text-cyan-300' : 'text-zinc-200'
                      }`}
                    >
                      {t(`forms.${f}.label`)}
                    </span>
                    <span className="block text-[11px] text-zinc-500 leading-tight mt-0.5">
                      {t(`forms.${f}.hint`)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {form === 'custom' && (
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">
                  {t('customTurns')}
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={customTurnsInput}
                  onFocus={selectOnFocus}
                  onChange={(e) => setCustomTurnsInput(sanitizeDecimal(e.target.value))}
                  className="input-field"
                />
              </div>
            )}

            {/* Quick M thread preset + Pitch P */}
            <div>
              <span className="block text-xs font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">
                {t('quickThread')}
              </span>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {QUICK_THREADS.map((qt) => {
                  const targetStr = L.isImperial ? (qt.pitch / MM).toFixed(4) : String(qt.pitch);
                  const active = pitchMm !== null && Math.abs(pitchMm - qt.pitch) < 0.01;
                  return (
                    <button
                      key={qt.label}
                      type="button"
                      onClick={() => {
                        triggerLight();
                        setPitchInput(targetStr);
                      }}
                      className={`px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-cyan-500/60 bg-cyan-500/15 text-cyan-300'
                          : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      {qt.label}
                    </button>
                  );
                })}
              </div>

              <label className="block text-xs font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">
                {t('pitchLabel').replace('(mm)', `(${L.unit})`)}
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={pitchInput}
                onFocus={selectOnFocus}
                onChange={(e) => setPitchInput(sanitizeDecimal(e.target.value))}
                placeholder={L.isImperial ? '0.0591' : '1.5'}
                className="input-field"
              />
            </div>

            {/* Required full thread depth t */}
            <div>
              <label className="block text-xs font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">
                {(isThrough ? t('wallThickness') : t('requiredDepth')).replace('(mm)', `(${L.unit})`)}
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={depthInput}
                onFocus={selectOnFocus}
                onChange={(e) => setDepthInput(sanitizeDecimal(e.target.value))}
                placeholder={L.isImperial ? '0.500' : '15'}
                className="input-field"
              />
            </div>

            {/* Optional chip clearance for blind holes */}
            {!isThrough && (
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">
                  {t('chipClearance').replace('(mm)', `(${L.unit})`)}
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={clearanceInput}
                  onFocus={selectOnFocus}
                  onChange={(e) => setClearanceInput(sanitizeDecimal(e.target.value))}
                  placeholder={L.isImperial ? '0.080' : '2'}
                  className="input-field"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Drawing & Results */}
        <div className="space-y-4">
          <div className="glass-module p-2 sm:p-4">
            <TapDepthDrawing
              isThrough={isThrough}
              unit={L.unit}
              tLabel={tLabel}
              chamferLabel={chamferLabel}
              zSafeLabel={zSafeLabel}
              drillLabel={drillLabel}
            />
          </div>

          <div className="glass-module">
            {!calc ? (
              <p className="text-sm text-zinc-500">{t('enterPrompt')}</p>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-emerald-300/80 mb-1">
                      {t('safeDepthResult')}
                    </span>
                    <span className="text-2xl font-bold text-emerald-400">
                      ≥ {fmt(calc.zSafeMm)} {L.unit}
                    </span>
                    {calc.zMinMm !== calc.zSafeMm && (
                      <span className="block text-xs text-zinc-400 mt-0.5">
                        {t('rangeMinSafe', {
                          min: fmt(calc.zMinMm),
                          max: fmt(calc.zSafeMm),
                          unit: L.unit,
                        })}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    aria-label={t('copy')}
                    className="shrink-0 flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 transition-colors hover:border-emerald-500/50 hover:text-emerald-300 active:scale-95"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-emerald-400" />
                    )}
                    <span className="hidden sm:inline">{copied ? t('copied') : t('copy')}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3.5">
                    <span className="block text-[11px] uppercase tracking-wider text-zinc-500 mb-1">
                      {t('chamferLength')}
                    </span>
                    <span className="text-lg font-bold text-cyan-400">
                      {turns.min === turns.max
                        ? `${fmt(calc.chamferMaxMm)} ${L.unit}`
                        : `${fmt(calc.chamferMinMm)} – ${fmt(calc.chamferMaxMm)} ${L.unit}`}
                    </span>
                    <span className="block text-[11px] text-zinc-500 mt-0.5">
                      {turns.min === turns.max
                        ? `${turns.max} × P`
                        : `${turns.min}–${turns.max} × P`}
                    </span>
                  </div>

                  {!isThrough && calc.drillMinMm !== null && (
                    <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3.5">
                      <span className="block text-[11px] uppercase tracking-wider text-zinc-500 mb-1">
                        {t('minDrillDepth')}
                      </span>
                      <span className="text-lg font-bold text-zinc-100">
                        ≥ {fmt(calc.drillMinMm)} {L.unit}
                      </span>
                      <span className="block text-[11px] text-zinc-500 mt-0.5">
                        {t('drillNote')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <p className="text-[11px] text-zinc-500 mt-4 leading-relaxed border-t border-zinc-800/80 pt-3">
              {t('standardNote')}
            </p>
          </div>
        </div>
      </div>

      <ClearFab onClear={clear} />
    </PageLayout>
  );
};

export default TapDepthPage;
