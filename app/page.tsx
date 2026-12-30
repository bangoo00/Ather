import {
  CalendarRange,
  Clock,
  Eye,
  Layers,
  Moon,
  MoonStar,
  NotebookPen,
  Printer,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

const BENEFITS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Eye,
    title: "وضوح بلا جلد ذات",
    text: "حوّل الشعور العام بالتقصير إلى أرقام بسيطة تكشف لك أين تحتاج للتحسين فعلاً.",
  },
  {
    icon: Layers,
    title: "روابط يومك في نظرة واحدة",
    text: "اكتشف تأثير نومك على التزامك بالصلوات ووردك اليومي خلال الشهر.",
  },
  {
    icon: Clock,
    title: "5 دقائق تكفي",
    text: "تسجيل سريع قبل النوم يفرّغ ذهنك ويحفظ ذكرياتك ومواقفك اليومية من الضياع.",
  },
];

const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: MoonStar,
    title: "الصلوات والسنن",
    text: "تتبّع الصلوات الخمس بدقة (في وقتها، متأخرة، قضاء) مع عداد السنن الرواتب.",
  },
  {
    icon: Sprout,
    title: "وردك اليومي (العادة المحورية)",
    text: "عادة مثبتة في الأعلى تركز عليها قبل أي شيء آخر، مع إمكانية إضافة عاداتك الخاصة.",
  },
  {
    icon: Moon,
    title: "تحليلات النوم",
    text: "احسب ساعات نومك تلقائياً وتابع جودة راحتك عبر منحنى بياني شهري هادئ.",
  },
  {
    icon: NotebookPen,
    title: "اليوميات والذكريات",
    text: "سطر واحد يوثق أجمل ما حدث في يومك، مع نجمة ⭐ لجمع أبرز أحداث الشهر.",
  },
  {
    icon: CalendarRange,
    title: "المراجعة الشهرية",
    text: "مقارنة أرقامك مع الشهر السابق لمعرفة مدى تطورك واستمراريتك.",
  },
  {
    icon: Printer,
    title: "جاهز للطباعة والأرشيف",
    text: "تاريخ عاداتك وشهورك محفوظ دائماً للمراجعة في أي وقت.",
  },
];

function Monogram() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#2D5A43] text-white"
    >
      <svg
        width={19}
        height={19}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6.5 18V11.2a5.5 5.5 0 0 1 11 0V18" />
        <path d="M4 18h16" />
        <path d="M12 4.1v1.5" />
      </svg>
    </span>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1B18]">
      {/* Top bar */}
      <header className="border-b border-[#EAE7E0]">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5" aria-label="أثر — الصفحة الرئيسية">
            <Monogram />
            <span className="text-[19px] font-semibold leading-none text-[#1C1B18]">أثر</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden text-[12px] text-[#6E6A61] sm:inline">نسخة شخصية</span>
            <Link
              href="/dashboard"
              className="inline-flex items-center rounded-lg border border-[#EAE7E0] bg-white px-4 py-2 text-[12.5px] font-medium text-[#1C1B18] transition-colors hover:border-[#2D5A43]/40 hover:text-[#2D5A43]"
            >
              دخول
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto w-full max-w-3xl px-5 pb-16 pt-16 text-center sm:px-6 sm:pb-20 sm:pt-24">
          <p className="text-[12px] font-medium tracking-[0.02em] text-[#2D5A43]">أثر | Ather</p>
          <h1 className="mt-5 text-balance text-[28px] font-semibold leading-[1.45] tracking-[-0.01em] text-[#1C1B18] sm:text-[40px] sm:leading-[1.4]">
            دفترك الرقمي الهادئ لتتبّع صلاتك، عاداتك، ونومك في 5 دقائق يومياً
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-[14.5px] leading-8 text-[#6E6A61] sm:text-[15.5px]">
            أثر يحوّل فكرة الدفتر الورقي الشهري إلى تجربة رقمية بسيطة تساعدك ترى يومك
            بوضوح، بدون تشتيت أو تعقيد.
          </p>

          <div className="mt-9 flex flex-col items-center">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-lg bg-[#2D5A43] px-6 py-3 text-[14.5px] font-medium text-white transition-colors hover:bg-[#244838]"
            >
              الدخول إلى دفتري
            </Link>
            <p className="mt-3.5 text-[12px] text-[#6E6A61]">
              <em className="not-italic">دخول مباشر حالياً — سيتم إضافة نظام الحسابات لاحقاً</em>
            </p>
          </div>
        </section>

        {/* Core benefits strip */}
        <section aria-label="أهم الفوائد" className="border-y border-[#EAE7E0] bg-white">
          <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-8 px-5 py-12 sm:grid-cols-3 sm:gap-10 sm:px-6 sm:py-14">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <Icon size={22} strokeWidth={1.5} className="text-[#2D5A43]" aria-hidden="true" />
                <h2 className="mt-4 text-[15.5px] font-semibold leading-7 text-[#1C1B18]">
                  {title}
                </h2>
                <p className="mt-2 text-[13.5px] leading-7 text-[#6E6A61]">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Key features grid */}
        <section aria-labelledby="features-title" className="mx-auto w-full max-w-5xl px-5 py-16 sm:px-6 sm:py-20">
          <div className="max-w-xl">
            <p className="text-[12px] font-medium text-[#2D5A43]">داخل الدفتر</p>
            <h2
              id="features-title"
              className="mt-2.5 text-[24px] font-semibold leading-[1.4] tracking-[-0.01em] text-[#1C1B18] sm:text-[28px]"
            >
              ست مساحات صغيرة تغطي يومك كله
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="rounded-xl border border-[#EAE7E0] bg-white p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#FAF9F6] text-[#2D5A43]">
                  <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-[15px] font-semibold leading-7 text-[#1C1B18]">
                  {title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-7 text-[#6E6A61]">{text}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#EAE7E0]">
        <div className="mx-auto w-full max-w-5xl px-5 py-8 text-center sm:px-6">
          <p className="text-[12.5px] text-[#6E6A61]">أثر — مساحة هادئة لمراجعة النفس</p>
        </div>
      </footer>
    </div>
  );
}
