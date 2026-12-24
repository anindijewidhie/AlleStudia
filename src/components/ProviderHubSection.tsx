import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  CheckCircle2,
  FileBadge,
  GraduationCap,
  Loader2,
  LogIn,
  ShieldCheck,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react';
import { PROVIDER_POLICY } from '../data/programs';
import { SUBJECT_CATALOG } from '../data/subjects';
import { useStudy } from '../context/AuthAndStudyContext';

const ALLOWED_CERT_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);
const MAX_CERT_BYTES = 4 * 1024 * 1024;
const INFLATION_CYCLES: Array<2 | 3 | 4> = [2, 3, 4];
const INFLATION_RATES = [2, 3, 4, 5] as const;

function fileToRawBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read the selected certificate file.'));
    reader.readAsDataURL(file);
  });
}

function formatUsd(amount: number): string {
  return `USD ${amount.toLocaleString('en-US')}`;
}

function projectInflationPay(baseUsd: number, annualRatePct: number, yearsElapsed: number): number {
  return Math.round(baseUsd * Math.pow(1 + annualRatePct / 100, yearsElapsed));
}

const SPECIALTY_OPTIONS = [
  ...SUBJECT_CATALOG.map((s) => s.name),
  'Early Childhood Foundations',
  'Special Needs & Accessibility',
  'History & Global Citizenship',
  'Vocational & Practical Skills',
];

export function ProviderHubSection() {
  const {
    user,
    providerApplication,
    submitProviderApplication,
    signInWithGoogle,
  } = useStudy();

  const [fullName, setFullName] = useState(user?.displayName || '');
  const [ageConfirmed18Plus, setAgeConfirmed18Plus] = useState(false);
  const [highSchoolCompleted, setHighSchoolCompleted] = useState(false);
  const [certificateTitle, setCertificateTitle] = useState('');
  const [certificateIssuer, setCertificateIssuer] = useState('');
  const [certificateYear, setCertificateYear] = useState('');
  const [certificateFileName, setCertificateFileName] = useState('');
  const [certificateSummary, setCertificateSummary] = useState('');

  const [hasUniversityDegree, setHasUniversityDegree] = useState(false);
  const [universityCertificateTitle, setUniversityCertificateTitle] = useState('');
  const [universityCertificateIssuer, setUniversityCertificateIssuer] = useState('');
  const [universityCertificateYear, setUniversityCertificateYear] = useState('');
  const [universityCertificateFileName, setUniversityCertificateFileName] = useState('');
  const [universityCertificateSummary, setUniversityCertificateSummary] = useState('');

  const [inflationCycleYears, setInflationCycleYears] = useState<2 | 3 | 4>(
    PROVIDER_POLICY.defaultInflationCycleYears
  );
  const [assumedInflationPct, setAssumedInflationPct] = useState<number>(3);
  const [specialties, setSpecialties] = useState<string[]>([SPECIALTY_OPTIONS[0]]);

  const [isScanningHighSchool, setIsScanningHighSchool] = useState(false);
  const [isScanningUniversity, setIsScanningUniversity] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (providerApplication) {
      setFullName(providerApplication.fullName || user?.displayName || '');
      setAgeConfirmed18Plus(Boolean(providerApplication.ageConfirmed18Plus));
      setHighSchoolCompleted(Boolean(providerApplication.highSchoolCompleted));
      setCertificateTitle(providerApplication.certificateTitle || '');
      setCertificateIssuer(providerApplication.certificateIssuer || '');
      setCertificateYear(providerApplication.certificateYear || '');
      setCertificateFileName(providerApplication.certificateFileName || '');
      setCertificateSummary(providerApplication.certificateSummary || '');
      setHasUniversityDegree(Boolean(providerApplication.hasUniversityDegree));
      setUniversityCertificateTitle(providerApplication.universityCertificateTitle || '');
      setUniversityCertificateIssuer(providerApplication.universityCertificateIssuer || '');
      setUniversityCertificateYear(providerApplication.universityCertificateYear || '');
      setUniversityCertificateFileName(providerApplication.universityCertificateFileName || '');
      setUniversityCertificateSummary(providerApplication.universityCertificateSummary || '');
      setInflationCycleYears(
        providerApplication.inflationCycleYears === 2 ||
          providerApplication.inflationCycleYears === 3 ||
          providerApplication.inflationCycleYears === 4
          ? providerApplication.inflationCycleYears
          : PROVIDER_POLICY.defaultInflationCycleYears
      );
      setSpecialties(
        providerApplication.specialties.length > 0
          ? providerApplication.specialties
          : [SPECIALTY_OPTIONS[0]]
      );
    } else if (user?.displayName && !fullName) {
      setFullName(user.displayName);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerApplication, user?.displayName]);

  const toggleSpecialty = (label: string) => {
    setSpecialties((prev) => {
      if (prev.includes(label)) {
        return prev.length > 1 ? prev.filter((item) => item !== label) : prev;
      }
      return [...prev, label].slice(0, 8);
    });
  };

  const clearUniversityCertificate = () => {
    setHasUniversityDegree(false);
    setUniversityCertificateTitle('');
    setUniversityCertificateIssuer('');
    setUniversityCertificateYear('');
    setUniversityCertificateFileName('');
    setUniversityCertificateSummary('');
  };

  const handleCertificateScan = async (
    e: ChangeEvent<HTMLInputElement>,
    certificateType: 'high_school' | 'university'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    if (!ALLOWED_CERT_TYPES.has(file.type)) {
      setErrorMsg('Please upload a JPG, PNG, WebP image or PDF certificate.');
      return;
    }
    if (file.size > MAX_CERT_BYTES) {
      setErrorMsg('Keep certificate scans under 4 MB.');
      return;
    }

    if (certificateType === 'high_school') {
      setCertificateFileName(file.name);
      setIsScanningHighSchool(true);
    } else {
      setHasUniversityDegree(true);
      setUniversityCertificateFileName(file.name);
      setIsScanningUniversity(true);
    }

    try {
      const base64Data = await fileToRawBase64(file);
      const res = await fetch('/api/providers/scan-certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          certificateType,
          mimeType: file.type,
          fileName: file.name,
          base64Data,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        holderName?: string;
        certificateTitle?: string;
        certificateIssuer?: string;
        certificateYear?: string;
        highSchoolDetected?: boolean;
        universityDetected?: boolean;
        age18PlusDetected?: boolean;
        certificateSummary?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Could not scan the uploaded certificate.');
      }

      if (data.holderName && (!fullName.trim() || certificateType === 'high_school')) {
        setFullName(data.holderName);
      }
      if (data.age18PlusDetected) {
        setAgeConfirmed18Plus(true);
      }

      if (certificateType === 'high_school') {
        if (data.certificateTitle) setCertificateTitle(data.certificateTitle);
        if (data.certificateIssuer) setCertificateIssuer(data.certificateIssuer);
        if (data.certificateYear) setCertificateYear(data.certificateYear);
        if (data.certificateSummary) setCertificateSummary(data.certificateSummary);
        setHighSchoolCompleted(true);
        setSuccessMsg(
          `Scanned high school certificate "${file.name}". Review the extracted metadata below.`
        );
      } else {
        setHasUniversityDegree(true);
        if (data.certificateTitle) setUniversityCertificateTitle(data.certificateTitle);
        if (data.certificateIssuer) setUniversityCertificateIssuer(data.certificateIssuer);
        if (data.certificateYear) setUniversityCertificateYear(data.certificateYear);
        if (data.certificateSummary) setUniversityCertificateSummary(data.certificateSummary);
        setSuccessMsg(
          `Scanned university certificate "${file.name}". Your application qualifies for the USD 2,500+ / month University Graduate tier.`
        );
      }
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : 'Unable to scan certificate automatically.'
      );
    } finally {
      if (certificateType === 'high_school') {
        setIsScanningHighSchool(false);
      } else {
        setIsScanningUniversity(false);
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!highSchoolCompleted) {
      setErrorMsg(
        'Scan and confirm your high school graduation certificate (required) to register as a provider.'
      );
      return;
    }

    if (hasUniversityDegree) {
      if (
        universityCertificateTitle.trim().length < 2 ||
        universityCertificateIssuer.trim().length < 2
      ) {
        setErrorMsg(
          'Enter your university degree title and issuing university (or scan the certificate) to claim the University Graduate pay tier.'
        );
        return;
      }
      if (universityCertificateFileName.trim().length < 1) {
        setErrorMsg(
          'Scan your university degree certificate file to qualify for higher monthly pay, or uncheck the optional university degree toggle.'
        );
        return;
      }
    }

    setIsSubmitting(true);
    try {
      await submitProviderApplication({
        fullName: fullName.trim() || user?.displayName || 'AlleStudia Provider',
        inflationCycleYears,
        ageConfirmed18Plus,
        highSchoolCompleted: true,
        certificateTitle: certificateTitle.trim() || 'High School Diploma',
        certificateIssuer: certificateIssuer.trim() || 'Issuing Institution',
        certificateYear: certificateYear.trim() || 'Submitted',
        certificateFileName: certificateFileName.trim() || 'high-school-certificate',
        certificateSummary:
          certificateSummary.trim() ||
          'High school graduation certificate metadata submitted by applicant.',
        hasUniversityDegree,
        universityCertificateTitle: hasUniversityDegree
          ? universityCertificateTitle.trim()
          : '',
        universityCertificateIssuer: hasUniversityDegree
          ? universityCertificateIssuer.trim()
          : '',
        universityCertificateYear: hasUniversityDegree
          ? universityCertificateYear.trim() || 'Submitted'
          : '',
        universityCertificateFileName: hasUniversityDegree
          ? universityCertificateFileName.trim()
          : '',
        universityCertificateSummary: hasUniversityDegree
          ? universityCertificateSummary.trim() ||
            'University degree certificate metadata submitted by applicant.'
          : '',
        specialties,
      });

      const tierText = hasUniversityDegree
        ? `${PROVIDER_POLICY.universityMonthlyPayLabel} (University Graduate tier)`
        : `${PROVIDER_POLICY.monthlyPayLabel} (High School Graduate tier)`;
      setSuccessMsg(
        user
          ? `Provider profile saved at ${tierText}, with inflation-adjusted raises reviewed every ${inflationCycleYears} years.`
          : `Provider details saved in local preview (${tierText}). Sign in with Google to submit permanently.`
      );
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : 'Unable to submit provider application.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeMonthlyUsd = hasUniversityDegree
    ? PROVIDER_POLICY.universityMonthlyPayUsd
    : PROVIDER_POLICY.monthlyPayUsd;
  const activeTierLabel = hasUniversityDegree
    ? PROVIDER_POLICY.universityMonthlyPayLabel
    : PROVIDER_POLICY.monthlyPayLabel;

  const projectionSteps = [0, 1, 2, 3].map((step) => {
    const years = step * inflationCycleYears;
    return {
      step,
      years,
      label: step === 0 ? 'Start' : `Raise ${step} (Yr ${years})`,
      hsPay: projectInflationPay(PROVIDER_POLICY.monthlyPayUsd, assumedInflationPct, years),
      uniPay: projectInflationPay(
        PROVIDER_POLICY.universityMonthlyPayUsd,
        assumedInflationPct,
        years
      ),
    };
  });

  return (
    <section
      id="provider-program"
      className="py-16 lg:py-20 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800"
    >
      <div className="max-w-[1280px] mx-auto px-6 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Policy Overview & Inflation-Adjusted Raise Preview */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-bold tracking-wide uppercase text-[#E8341A] dark:text-[#F5C518]">
                Open Provider Program · Teacher & Tutor Equivalent
              </p>
              <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold tracking-tight leading-tight text-zinc-900 dark:text-zinc-50">
                Earn USD 2,000–2,500+ monthly, raised with inflation.
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Everybody can become a provider on AlleStudia. Providers serve as the full
                equivalent of teachers and tutors—scanning your high school certificate is
                required, and scanning a university degree certificate unlocks higher monthly pay.
                Monthly payments are adjusted upward for inflation every few years.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div
                className={`p-4 rounded-xl border transition-colors ${
                  !hasUniversityDegree
                    ? 'border-[#2DB84B] bg-[#2DB84B]/5 dark:bg-[#2DB84B]/10'
                    : 'border-zinc-200 dark:border-zinc-800 bg-[#FAF9F7] dark:bg-zinc-950'
                }`}
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  High School Graduate
                </p>
                <p className="text-2xl font-extrabold tabular-nums text-zinc-900 dark:text-zinc-50 mt-1">
                  USD 2,000
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                  Base monthly pay · Required scan
                </p>
              </div>
              <div
                className={`p-4 rounded-xl border transition-colors ${
                  hasUniversityDegree
                    ? 'border-[#E8341A] bg-[#E8341A]/5 dark:bg-[#E8341A]/10'
                    : 'border-zinc-200 dark:border-zinc-800 bg-[#FAF9F7] dark:bg-zinc-950'
                }`}
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  University Graduate
                </p>
                <p className="text-2xl font-extrabold tabular-nums text-zinc-900 dark:text-zinc-50 mt-1">
                  USD 2,500+
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                  Enhanced monthly pay · Optional degree scan
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
              <p className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#2DB84B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                    Role Equivalence:{' '}
                  </strong>
                  {PROVIDER_POLICY.roleEquivalent}.
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <FileBadge className="w-4 h-4 text-[#F5C518] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                    Certificates Required:{' '}
                  </strong>
                  {PROVIDER_POLICY.certificateRequirement}
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <TrendingUp className="w-4 h-4 text-[#2DB84B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                    Inflation Raises:{' '}
                  </strong>
                  {PROVIDER_POLICY.inflationRaisePolicy}
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#E8341A] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                    Privacy Guarantee:{' '}
                  </strong>
                  Both certificate scans extract verification metadata only—raw images and PDFs are
                  never saved in our database, and your record stays owner-locked.
                </span>
              </p>
            </div>

            {/* Interactive Inflation-Adjusted Raise Preview */}
            <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAF9F7] dark:bg-zinc-950 space-y-4">
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#2DB84B]" aria-hidden="true" />
                  Inflation-Adjusted Raise Preview
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Illustrative projection based on your selected review cycle and assumed annual
                  inflation rate.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                    Raise Review Cycle
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {INFLATION_CYCLES.map((cycle) => {
                      const active = inflationCycleYears === cycle;
                      return (
                        <button
                          key={cycle}
                          type="button"
                          onClick={() => setInflationCycleYears(cycle)}
                          aria-pressed={active}
                          className={`px-2 py-1.5 text-xs font-semibold rounded-lg border transition-colors tabular-nums cursor-pointer ${
                            active
                              ? 'bg-[#2DB84B] text-white border-[#2DB84B]'
                              : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                          }`}
                        >
                          {cycle} yrs
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                    Assumed Annual Inflation
                  </p>
                  <div className="grid grid-cols-4 gap-1">
                    {INFLATION_RATES.map((rate) => {
                      const active = assumedInflationPct === rate;
                      return (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => setAssumedInflationPct(rate)}
                          aria-pressed={active}
                          className={`px-1.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors tabular-nums cursor-pointer ${
                            active
                              ? 'bg-zinc-900 dark:bg-[#F5C518] text-white dark:text-zinc-950 border-zinc-900 dark:border-[#F5C518]'
                              : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                          }`}
                        >
                          {rate}%
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">
                      <th className="py-2 pr-2 font-semibold">Milestone</th>
                      <th
                        className={`py-2 px-2 font-semibold text-right ${
                          !hasUniversityDegree ? 'text-[#1E8A36] dark:text-[#4ADE80]' : ''
                        }`}
                      >
                        High School
                      </th>
                      <th
                        className={`py-2 pl-2 font-semibold text-right ${
                          hasUniversityDegree ? 'text-[#E8341A] dark:text-[#F87171]' : ''
                        }`}
                      >
                        University
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70 tabular-nums">
                    {projectionSteps.map((row) => (
                      <tr key={row.step}>
                        <td className="py-2 pr-2 text-zinc-700 dark:text-zinc-300 font-medium">
                          {row.label}
                        </td>
                        <td
                          className={`py-2 px-2 text-right font-semibold ${
                            !hasUniversityDegree
                              ? 'text-[#1E8A36] dark:text-[#4ADE80]'
                              : 'text-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          {formatUsd(row.hsPay)}
                        </td>
                        <td
                          className={`py-2 pl-2 text-right font-semibold ${
                            hasUniversityDegree
                              ? 'text-[#E8341A] dark:text-[#F87171]'
                              : 'text-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          {formatUsd(row.uniPay)}+
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Illustrative estimate only (compounded at {assumedInflationPct}%/yr every{' '}
                {inflationCycleYears} years). Actual adjustments follow published inflation reviews.
              </p>
            </div>
          </div>

          {/* Right Column: Dual Certificate Onboarding Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 lg:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4">
                <div>
                  <h3 className="text-lg font-extrabold text-zinc-900 dark:text-zinc-50">
                    Provider Onboarding & Certificate Scans
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5 tabular-nums">
                    {providerApplication
                      ? `Status: ${providerApplication.status.toUpperCase()} · ${
                          providerApplication.hasUniversityDegree
                            ? `${PROVIDER_POLICY.universityMonthlyPayLabel} (University)`
                            : `${PROVIDER_POLICY.monthlyPayLabel} (High School)`
                        } · Raise review every ${providerApplication.inflationCycleYears} yrs`
                      : 'Scan your required high school certificate and optional university degree to set your monthly pay tier.'}
                  </p>
                </div>
                {!user && (
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-zinc-900 dark:bg-[#E8341A] hover:bg-[#E8341A] dark:hover:bg-[#C42812] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                    Sign In with Google
                  </button>
                )}
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg border border-[#E8341A]/40 bg-[#E8341A]/5 text-xs font-medium text-[#C42812] dark:text-[#F87171]"
                >
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div
                  role="status"
                  className="p-3.5 rounded-lg border border-[#2DB84B]/40 bg-[#2DB84B]/10 text-xs font-medium text-[#1E8A36] dark:text-[#4ADE80]"
                >
                  {successMsg}
                </div>
              )}

              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
                {/* 1. Required High School Graduation Certificate */}
                <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                    <div>
                      <p className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                        <FileBadge className="w-4 h-4 text-[#2DB84B]" aria-hidden="true" />
                        1. High School Graduation Certificate (Required)
                      </p>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                        JPG, PNG, WebP, or PDF (max 4 MB). Unlocks base pay: USD 2,000 / month.
                        {certificateFileName && (
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                            {' '}
                            Scanned: {certificateFileName}
                          </span>
                        )}
                      </p>
                    </div>
                    <label className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-zinc-900 dark:bg-[#2DB84B] hover:bg-[#2DB84B] dark:hover:bg-[#1E8A36] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                      {isScanningHighSchool ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          Scanning...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4" aria-hidden="true" />
                          Scan High School Cert
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        disabled={isScanningHighSchool}
                        onChange={(e) => void handleCertificateScan(e, 'high_school')}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="prov-fullname"
                        className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                      >
                        Full Name (Chosen Name Welcome)
                      </label>
                      <input
                        id="prov-fullname"
                        type="text"
                        required
                        maxLength={100}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your name as teacher / tutor provider"
                        className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="prov-cert-year"
                        className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                      >
                        High School Graduation Year
                      </label>
                      <input
                        id="prov-cert-year"
                        type="text"
                        required
                        maxLength={32}
                        value={certificateYear}
                        onChange={(e) => setCertificateYear(e.target.value)}
                        placeholder="e.g., 2022"
                        className="w-full px-3.5 py-2 text-sm tabular-nums bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="prov-cert-title"
                        className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                      >
                        High School Certificate Title
                      </label>
                      <input
                        id="prov-cert-title"
                        type="text"
                        required
                        maxLength={140}
                        value={certificateTitle}
                        onChange={(e) => setCertificateTitle(e.target.value)}
                        placeholder="e.g., High School Diploma / IB DP / A-Levels"
                        className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="prov-cert-issuer"
                        className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                      >
                        Issuing High School / Board
                      </label>
                      <input
                        id="prov-cert-issuer"
                        type="text"
                        required
                        maxLength={140}
                        value={certificateIssuer}
                        onChange={(e) => setCertificateIssuer(e.target.value)}
                        placeholder="e.g., National Education Board or AlleStudia"
                        className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="prov-cert-summary"
                      className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                    >
                      High School Verification Summary (no sensitive ID numbers)
                    </label>
                    <textarea
                      id="prov-cert-summary"
                      required
                      rows={2}
                      maxLength={1200}
                      value={certificateSummary}
                      onChange={(e) => setCertificateSummary(e.target.value)}
                      placeholder="Auto-filled from your certificate scan or briefly summarize your credential..."
                      className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                    />
                  </div>
                </div>

                {/* 2. Optional University Degree Certificate */}
                <div className="p-5 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-[#E8341A]" aria-hidden="true" />
                        2. University Degree Certificate (Optional — Higher Pay)
                      </p>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                        If you hold a university degree, scan it to unlock the USD 2,500+ / month
                        University Graduate tier.
                        {universityCertificateFileName && (
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                            {' '}
                            Scanned: {universityCertificateFileName}
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <label className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#E8341A] hover:bg-[#C42812] rounded-lg transition-colors whitespace-nowrap cursor-pointer">
                        {isScanningUniversity ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                            Scanning...
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4" aria-hidden="true" />
                            Scan University Cert
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,application/pdf"
                          disabled={isScanningUniversity}
                          onChange={(e) => void handleCertificateScan(e, 'university')}
                          className="sr-only"
                        />
                      </label>
                      {hasUniversityDegree && (
                        <button
                          type="button"
                          onClick={clearUniversityCertificate}
                          aria-label="Remove optional university certificate"
                          className="p-2 text-zinc-500 hover:text-[#E8341A] border border-zinc-200 dark:border-zinc-700 rounded-lg cursor-pointer"
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  <label className="flex items-center gap-2.5 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={hasUniversityDegree}
                      onChange={(e) => {
                        if (!e.target.checked) {
                          clearUniversityCertificate();
                        } else {
                          setHasUniversityDegree(true);
                        }
                      }}
                      className="w-4 h-4 accent-[#E8341A]"
                    />
                    Include my university degree certificate to apply for higher monthly pay (USD
                    2,500+ / month).
                  </label>

                  {hasUniversityDegree && (
                    <div className="space-y-4 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="prov-uni-title"
                            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                          >
                            University Degree Title
                          </label>
                          <input
                            id="prov-uni-title"
                            type="text"
                            required={hasUniversityDegree}
                            maxLength={140}
                            value={universityCertificateTitle}
                            onChange={(e) => setUniversityCertificateTitle(e.target.value)}
                            placeholder="e.g., Bachelor of Science / Master of Education"
                            className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="prov-uni-year"
                            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                          >
                            Graduation Year
                          </label>
                          <input
                            id="prov-uni-year"
                            type="text"
                            maxLength={32}
                            value={universityCertificateYear}
                            onChange={(e) => setUniversityCertificateYear(e.target.value)}
                            placeholder="e.g., 2025"
                            className="w-full px-3.5 py-2 text-sm tabular-nums bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="prov-uni-issuer"
                          className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                        >
                          Issuing University / College
                        </label>
                        <input
                          id="prov-uni-issuer"
                          type="text"
                          required={hasUniversityDegree}
                          maxLength={140}
                          value={universityCertificateIssuer}
                          onChange={(e) => setUniversityCertificateIssuer(e.target.value)}
                          placeholder="e.g., University name or AlleStudia Degree Program"
                          className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="prov-uni-summary"
                          className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                        >
                          University Degree Verification Summary (no sensitive ID numbers)
                        </label>
                        <textarea
                          id="prov-uni-summary"
                          rows={2}
                          maxLength={1200}
                          value={universityCertificateSummary}
                          onChange={(e) => setUniversityCertificateSummary(e.target.value)}
                          placeholder="Auto-filled from your university degree scan or briefly summarize your degree..."
                          className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:border-[#E8341A] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Eligibility Confirmations & Inflation Cycle Preference */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-2.5">
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-50">
                      Eligibility Confirmation
                    </p>
                    <label className="flex items-start gap-2.5 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        required
                        checked={highSchoolCompleted}
                        onChange={(e) => setHighSchoolCompleted(e.target.checked)}
                        className="w-4 h-4 accent-[#2DB84B] mt-0.5 shrink-0"
                      />
                      <span>
                        <strong>Required:</strong> I have completed high school education (or an
                        AlleStudia Education Type).
                      </span>
                    </label>
                    <label className="flex items-start gap-2.5 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ageConfirmed18Plus}
                        onChange={(e) => setAgeConfirmed18Plus(e.target.checked)}
                        className="w-4 h-4 accent-[#2DB84B] mt-0.5 shrink-0"
                      />
                      <span>Optional confirmation: I am aged at least 18 years old.</span>
                    </label>
                  </div>

                  <div className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-2.5">
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-50">
                      Inflation-Adjusted Raise Cycle
                    </p>
                    <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                      Choose your preferred review cadence for periodic inflation adjustments.
                    </p>
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {INFLATION_CYCLES.map((cycle) => {
                        const active = inflationCycleYears === cycle;
                        return (
                          <button
                            key={cycle}
                            type="button"
                            onClick={() => setInflationCycleYears(cycle)}
                            aria-pressed={active}
                            className={`px-2.5 py-2 text-xs font-semibold rounded-lg border transition-colors tabular-nums cursor-pointer ${
                              active
                                ? 'bg-[#2DB84B] text-white border-[#2DB84B]'
                                : 'bg-[#FAF9F7] dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                            }`}
                          >
                            Every {cycle}y
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Teaching / Providing Specialties */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Teaching & Material Specialties (choose 1–8)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SPECIALTY_OPTIONS.map((spec) => {
                      const active = specialties.includes(spec);
                      return (
                        <button
                          key={spec}
                          type="button"
                          onClick={() => toggleSpecialty(spec)}
                          aria-pressed={active}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#E8341A] text-white border-[#E8341A]'
                              : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                          }`}
                        >
                          {spec}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                  <div className="text-xs text-zinc-600 dark:text-zinc-400 tabular-nums space-y-0.5">
                    <p>
                      Tier Pay:{' '}
                      <strong className="text-zinc-900 dark:text-zinc-100">
                        {activeTierLabel}
                      </strong>{' '}
                      ({formatUsd(activeMonthlyUsd)} base)
                    </p>
                    <p>
                      Inflation review every{' '}
                      <strong className="text-zinc-900 dark:text-zinc-100">
                        {inflationCycleYears} years
                      </strong>{' '}
                      · Teacher / Tutor Equivalent
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#E8341A] hover:bg-[#C42812] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        Saving...
                      </>
                    ) : providerApplication ? (
                      'Update Provider Profile'
                    ) : (
                      'Submit Provider Application'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
