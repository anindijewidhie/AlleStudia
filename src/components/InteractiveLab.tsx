import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import { ACADEMIC_TERM_SYSTEMS } from '../data/programs';
import { useStudy } from '../context/AuthAndStudyContext';
import { InteractiveLabType, TermSystemId } from '../types/allestudia';

interface InteractiveLabProps {
  labType: InteractiveLabType;
  prompt: string;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function InteractiveLab({ labType, prompt }: InteractiveLabProps) {
  const { draftTrack, selectDraftTrack } = useStudy();

  // 1. Ratio Mixer State
  const [partA, setPartA] = useState(3);
  const [partB, setPartB] = useState(5);
  const [multiplier, setMultiplier] = useState(2);

  // 2. Geometry Polygon State
  const [sides, setSides] = useState(6);
  const [radius, setRadius] = useState(86);

  // 3. Ecosystem Balance State
  const [sunlight, setSunlight] = useState(75);
  const [moisture, setMoisture] = useState(70);
  const [consumerLoad, setConsumerLoad] = useState(45);

  // 4. Rhetoric Builder State
  const [hasClaim, setHasClaim] = useState(true);
  const [hasEvidence, setHasEvidence] = useState(true);
  const [hasWarrant, setHasWarrant] = useState(false);

  // 5. Degree Planner State
  const [degreeYears, setDegreeYears] = useState(3);
  const [weeklyHours, setWeeklyHours] = useState(14);

  const ratioMath = useMemo(() => {
    const scaledA = partA * multiplier;
    const scaledB = partB * multiplier;
    const divisor = gcd(partA, partB);
    return {
      scaledA,
      scaledB,
      unitA: partA / divisor,
      unitB: partB / divisor,
      total: scaledA + scaledB,
    };
  }, [partA, partB, multiplier]);

  const polygonPoints = useMemo(() => {
    const cx = 130;
    const cy = 120;
    return Array.from({ length: sides }, (_, idx) => {
      const angle = (idx * 2 * Math.PI) / sides - Math.PI / 2;
      return {
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle),
      };
    });
  }, [sides, radius]);

  const ecoMetrics = useMemo(() => {
    const producer = Math.round((sunlight * 0.55 + moisture * 0.45) * 0.95);
    const herbivore = Math.min(100, Math.round(producer * 0.72 - consumerLoad * 0.2));
    const netStability = producer - consumerLoad;
    const status =
      producer < 40
        ? { label: 'PRODUCER STRESS', ok: false, note: 'Low sunlight or moisture reduces plant biomass.' }
        : netStability < 10
        ? { label: 'OVERGRAZING LOAD', ok: false, note: 'Consumer demand exceeds primary producer recovery.' }
        : { label: 'NOMINAL EQUILIBRIUM', ok: true, note: 'Trophic energy transfer sustains balanced biomass.' };
    return { producer, herbivore: Math.max(5, herbivore), status };
  }, [sunlight, moisture, consumerLoad]);

  const activeTermObj =
    ACADEMIC_TERM_SYSTEMS.find((t) => t.id === draftTrack.termSystem) ||
    ACADEMIC_TERM_SYSTEMS[1];

  const degreeMetrics = useMemo(() => {
    const totalCredits = degreeYears * 60;
    const terms = degreeYears * activeTermObj.termsPerYear;
    const weeksPerTerm = Math.round((activeTermObj.monthsPerTerm * 52) / 12);
    const creditsPerTerm = Math.round(totalCredits / terms);
    const hoursPerCredit = Math.round((weeklyHours * weeksPerTerm) / creditsPerTerm);
    return { totalCredits, terms, creditsPerTerm, hoursPerCredit };
  }, [degreeYears, weeklyHours, activeTermObj]);

  return (
    <div className="bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 lg:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
            Interactive Concept Lab
          </h4>
          <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-0.5">{prompt}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setPartA(3);
            setPartB(5);
            setMultiplier(2);
            setSides(6);
            setRadius(86);
            setSunlight(75);
            setMoisture(70);
            setConsumerLoad(45);
            setHasClaim(true);
            setHasEvidence(true);
            setHasWarrant(false);
            setDegreeYears(3);
            setWeeklyHours(14);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset Lab
        </button>
      </div>

      {labType === 'ratio_mixer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-5 space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold tabular-nums text-zinc-700 dark:text-zinc-200">
                <span>Component A (Spring Red)</span>
                <span>{ratioMath.scaledA} units</span>
              </div>
              <div className="h-6 bg-zinc-100 dark:bg-zinc-800 rounded-md overflow-hidden flex">
                <div
                  style={{ width: `${(ratioMath.scaledA / 50) * 100}%` }}
                  className="bg-[#E8341A] transition-all duration-150"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold tabular-nums text-zinc-700 dark:text-zinc-200">
                <span>Component B (Leaf Green)</span>
                <span>{ratioMath.scaledB} units</span>
              </div>
              <div className="h-6 bg-zinc-100 dark:bg-zinc-800 rounded-md overflow-hidden flex">
                <div
                  style={{ width: `${(ratioMath.scaledB / 50) * 100}%` }}
                  className="bg-[#2DB84B] transition-all duration-150"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap gap-6 text-xs tabular-nums">
              <div>
                <span className="text-zinc-500 dark:text-zinc-400">Scaled Ratio: </span>
                <strong className="text-zinc-900 dark:text-zinc-100">
                  {ratioMath.scaledA} : {ratioMath.scaledB}
                </strong>
              </div>
              <div>
                <span className="text-zinc-500 dark:text-zinc-400">Simplified Unit Ratio: </span>
                <strong className="text-[#C42812] dark:text-[#F5C518]">
                  {ratioMath.unitA} : {ratioMath.unitB}
                </strong>
              </div>
              <div>
                <span className="text-zinc-500 dark:text-zinc-400">Total Batch: </span>
                <strong className="text-zinc-900 dark:text-zinc-100">{ratioMath.total} units</strong>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div>
              <label htmlFor="lab-part-a" className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1 tabular-nums">
                <span>Base Part A</span>
                <span>{partA} parts</span>
              </label>
              <input
                id="lab-part-a"
                type="range"
                min={1}
                max={10}
                value={partA}
                onChange={(e) => setPartA(Number(e.target.value))}
                className="w-full accent-[#E8341A] cursor-pointer"
              />
            </div>
            <div>
              <label htmlFor="lab-part-b" className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1 tabular-nums">
                <span>Base Part B</span>
                <span>{partB} parts</span>
              </label>
              <input
                id="lab-part-b"
                type="range"
                min={1}
                max={10}
                value={partB}
                onChange={(e) => setPartB(Number(e.target.value))}
                className="w-full accent-[#2DB84B] cursor-pointer"
              />
            </div>
            <div>
              <label htmlFor="lab-mult" className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1 tabular-nums">
                <span>Scale Multiplier</span>
                <span>{multiplier}x</span>
              </label>
              <input
                id="lab-mult"
                type="range"
                min={1}
                max={5}
                value={multiplier}
                onChange={(e) => setMultiplier(Number(e.target.value))}
                className="w-full accent-zinc-900 dark:accent-[#F5C518] cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {labType === 'geometry_polygon' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 flex items-center justify-center">
            <svg width="260" height="240" viewBox="0 0 260 240" aria-label={`Regular ${sides}-sided polygon triangulation`}>
              <polygon
                points={polygonPoints.map((p) => `${p.x},${p.y}`).join(' ')}
                fill="#F5C518"
                fillOpacity="0.22"
                className="stroke-zinc-900 dark:stroke-zinc-100"
                strokeWidth="2.5"
              />
              {polygonPoints.slice(2, -1).map((p, idx) => (
                <line
                  key={idx}
                  x1={polygonPoints[0].x}
                  y1={polygonPoints[0].y}
                  x2={p.x}
                  y2={p.y}
                  stroke="#E8341A"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
              ))}
              {polygonPoints.map((p, idx) => (
                <circle
                  key={idx}
                  cx={p.x}
                  cy={p.y}
                  r={idx === 0 ? 5 : 3.5}
                  fill={idx === 0 ? '#E8341A' : '#2DB84B'}
                />
              ))}
            </svg>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-3 gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 tabular-nums">
              <div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Triangles (n−2)</p>
                <p className="text-lg font-extrabold text-zinc-900 dark:text-zinc-50">{sides - 2}</p>
              </div>
              <div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Each Angle</p>
                <p className="text-lg font-extrabold text-[#C42812] dark:text-[#F5C518]">
                  {(((sides - 2) * 180) / sides).toFixed(1)}°
                </p>
              </div>
              <div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Total Sum</p>
                <p className="text-lg font-extrabold text-[#1E8A36] dark:text-[#4ADE80]">
                  {(sides - 2) * 180}°
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="poly-sides" className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1 tabular-nums">
                <span>Polygon Sides (n)</span>
                <span>{sides} sides</span>
              </label>
              <input
                id="poly-sides"
                type="range"
                min={3}
                max={10}
                value={sides}
                onChange={(e) => setSides(Number(e.target.value))}
                className="w-full accent-[#E8341A] cursor-pointer"
              />
            </div>
            <div>
              <label htmlFor="poly-radius" className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1 tabular-nums">
                <span>Circumradius</span>
                <span>{radius} px</span>
              </label>
              <input
                id="poly-radius"
                type="range"
                min={50}
                max={105}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-[#2DB84B] cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {labType === 'ecosystem_balance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">System State</span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                  ecoMetrics.status.ok
                    ? 'text-[#1E8A36] dark:text-[#4ADE80]'
                    : 'text-[#C42812] dark:text-[#F87171]'
                }`}
              >
                {ecoMetrics.status.ok ? (
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                )}
                {ecoMetrics.status.label}
              </span>
            </div>

            <div className="space-y-3 tabular-nums">
              <div>
                <div className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1">
                  <span>Primary Producer Biomass</span>
                  <span>{ecoMetrics.producer}%</span>
                </div>
                <div className="h-4 bg-zinc-100 dark:bg-zinc-800 rounded overflow-hidden">
                  <div
                    style={{ width: `${ecoMetrics.producer}%` }}
                    className="h-full bg-[#2DB84B] transition-all duration-150"
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1">
                  <span>Sustainable Herbivore Capacity</span>
                  <span>{ecoMetrics.herbivore}%</span>
                </div>
                <div className="h-4 bg-zinc-100 dark:bg-zinc-800 rounded overflow-hidden">
                  <div
                    style={{ width: `${ecoMetrics.herbivore}%` }}
                    className="h-full bg-[#F5C518] transition-all duration-150"
                  />
                </div>
              </div>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-300 pt-1">{ecoMetrics.status.note}</p>
          </div>

          <div className="lg:col-span-5 space-y-3.5">
            <div>
              <label htmlFor="eco-sun" className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1 tabular-nums">
                <span>Sunlight Intensity</span>
                <span>{sunlight}%</span>
              </label>
              <input
                id="eco-sun"
                type="range"
                min={10}
                max={100}
                value={sunlight}
                onChange={(e) => setSunlight(Number(e.target.value))}
                className="w-full accent-[#F5C518] cursor-pointer"
              />
            </div>
            <div>
              <label htmlFor="eco-rain" className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1 tabular-nums">
                <span>Moisture Level</span>
                <span>{moisture}%</span>
              </label>
              <input
                id="eco-rain"
                type="range"
                min={10}
                max={100}
                value={moisture}
                onChange={(e) => setMoisture(Number(e.target.value))}
                className="w-full accent-[#2DB84B] cursor-pointer"
              />
            </div>
            <div>
              <label htmlFor="eco-load" className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1 tabular-nums">
                <span>Consumer Grazing Load</span>
                <span>{consumerLoad}%</span>
              </label>
              <input
                id="eco-load"
                type="range"
                min={10}
                max={95}
                value={consumerLoad}
                onChange={(e) => setConsumerLoad(Number(e.target.value))}
                className="w-full accent-[#E8341A] cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {labType === 'rhetoric_builder' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setHasClaim((v) => !v)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                hasClaim
                  ? 'bg-[#E8341A] text-white border-[#E8341A]'
                  : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700'
              }`}
            >
              {hasClaim ? '✓ Claim Included' : '+ Add Claim'}
            </button>
            <button
              type="button"
              onClick={() => setHasEvidence((v) => !v)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                hasEvidence
                  ? 'bg-[#F5C518] text-zinc-950 border-[#F5C518]'
                  : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700'
              }`}
            >
              {hasEvidence ? '✓ Evidence Included' : '+ Add Evidence'}
            </button>
            <button
              type="button"
              onClick={() => setHasWarrant((v) => !v)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                hasWarrant
                  ? 'bg-[#2DB84B] text-white border-[#2DB84B]'
                  : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700'
              }`}
            >
              {hasWarrant ? '✓ Warrant Included' : '+ Add Warrant'}
            </button>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-500 dark:text-zinc-400">Assembled Paragraph</span>
              <span
                className={`inline-flex items-center gap-1.5 font-bold ${
                  hasClaim && hasEvidence && hasWarrant
                    ? 'text-[#1E8A36] dark:text-[#4ADE80]'
                    : 'text-[#C42812] dark:text-[#F87171]'
                }`}
              >
                {hasClaim && hasEvidence && hasWarrant ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    COHERENT ARGUMENT
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                    INCOMPLETE REASONING
                  </>
                )}
              </span>
            </div>
            <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
              {hasClaim && (
                <span className="font-semibold text-[#C42812] dark:text-[#FCA5A5]">
                  Asynchronous distance study expands completion rates for learners with medical or
                  work responsibilities.{' '}
                </span>
              )}
              {hasEvidence && (
                <span className="bg-[#F5C518]/25 dark:bg-[#F5C518]/20 px-1 rounded">
                  In multi-structure modular pathways, students who pause and resume lessons without
                  attendance penalties complete twice as many units per term.{' '}
                </span>
              )}
              {hasWarrant && (
                <span className="font-medium text-[#1E8A36] dark:text-[#4ADE80]">
                  This shows that removing rigid classroom schedules allows cognitive effort to go
                  toward mastery rather than logistical survival.
                </span>
              )}
              {!hasClaim && !hasEvidence && !hasWarrant && (
                <span className="text-zinc-400 dark:text-zinc-500">
                  Toggle Claim, Evidence, and Warrant above to construct a complete argument.
                </span>
              )}
            </p>
          </div>
        </div>
      )}

      {labType === 'degree_planner' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4].map((yrs) => (
                <button
                  key={yrs}
                  type="button"
                  onClick={() => setDegreeYears(yrs)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer tabular-nums ${
                    degreeYears === yrs
                      ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100'
                      : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700'
                  }`}
                >
                  {yrs}-Year Degree
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {ACADEMIC_TERM_SYSTEMS.map((termSys) => (
                <button
                  key={termSys.id}
                  type="button"
                  onClick={() => selectDraftTrack({ termSystem: termSys.id as TermSystemId })}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer tabular-nums ${
                    draftTrack.termSystem === termSys.id
                      ? 'bg-[#2DB84B] text-white border-[#2DB84B]'
                      : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700'
                  }`}
                >
                  {termSys.title}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="deg-hours" className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1 tabular-nums">
                <span>Available Study Time</span>
                <span>{weeklyHours} hrs / week</span>
              </label>
              <input
                id="deg-hours"
                type="range"
                min={5}
                max={40}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value))}
                className="w-full accent-[#E8341A] cursor-pointer"
              />
            </div>
          </div>

          <div className="lg:col-span-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-5 grid grid-cols-2 gap-4 tabular-nums">
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Total Degree Credits</p>
              <p className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50">
                {degreeMetrics.totalCredits}
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Terms ({activeTermObj.title})
              </p>
              <p className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50">
                {degreeMetrics.terms} terms
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Target Load / Term</p>
              <p className="text-xl font-extrabold text-[#C42812] dark:text-[#F5C518]">
                {degreeMetrics.creditsPerTerm} credits
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Study Effort / Credit</p>
              <p className="text-xl font-extrabold text-[#1E8A36] dark:text-[#4ADE80]">
                {degreeMetrics.hoursPerCredit} hrs
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
