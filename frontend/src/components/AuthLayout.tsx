import backdrop from "../assets/images/taskmind_auth_backdrop_1797871431671.jpg"
import type { ReactNode } from 'react';
import { CalendarClock, CheckSquare, Sparkles } from 'lucide-react';

interface AuthLayoutProps {
  children: ReactNode;
}

export function BrandMark({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        className={`inline-flex items-center justify-center w-9 h-9 rounded-[10px] font-bold text-sm tracking-tight tm-display italic ${
          inverse
            ? 'bg-gradient-to-br from-amber-300 via-violet-300 to-indigo-400 text-[#191038] shadow-lg'
            : 'tm-brand-badge text-white'
        }`}
        aria-hidden="true"
      >
        TM
      </span>
      <span
        className={`tm-display text-[21px] font-semibold tracking-tight ${
          inverse ? 'text-white' : 'text-[var(--tm-text)]'
        }`}
      >
        Task<span className={inverse ? 'italic text-amber-200' : 'italic text-[var(--tm-accent)]'}>Mind</span>
      </span>
    </span>
  );
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 tm-auth-canvas">
      {/* Left Brand Editorial Artwork Column */}
      <aside className="relative lg:col-span-6 overflow-hidden bg-[var(--tm-brand-panel)] text-white px-8 py-10 lg:px-14 lg:py-12 flex flex-col justify-between">
        <img
          src={backdrop}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-right scale-[1.03]"
        />
        {/* Measured scrim ensuring crisp >= 4.5:1 text contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#140c2e]/92 via-[#1b1140]/76 to-[#1a103d]/55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#130b2b]/85 via-transparent to-[#180f38]/55"
        />

        <div className="relative z-10">
          <BrandMark inverse />

          <div className="mt-10 lg:mt-20 max-w-lg">
            <blockquote
              className="tm-display italic text-3xl sm:text-4xl lg:text-[46px] font-medium leading-[1.15] tracking-[-0.01em] text-white"
              style={{ textWrap: 'balance' }}
            >
              “Büyük işler, doğru sıralanmış küçük adımların sessiz zaferidir.”
            </blockquote>
            <p className="mt-5 text-[15px] leading-relaxed text-indigo-100/95 max-w-md">
              Fikirlerinizi panolarda toplayın, renkli listelerle ritminizi kurun ve tek bir
              cümleden Gemini ile hazır görevler oluşturun.
            </p>
          </div>

          <div className="mt-10 lg:mt-12 space-y-4 max-w-md">
            <div className="flex items-start gap-3.5 rounded-[14px] bg-white/8 backdrop-blur-md border border-white/12 p-3.5">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-[10px] bg-violet-400/20 text-violet-200 shrink-0">
                <CheckSquare className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">Renkli pano ve liste düzeni</p>
                <p className="text-xs leading-relaxed text-indigo-100/80 mt-0.5">
                  Her projeye ayrı atmosfer, aşamadan aşamaya net ve keyifli bir akış.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-[14px] bg-white/8 backdrop-blur-md border border-white/12 p-3.5">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-[10px] bg-amber-300/20 text-amber-200 shrink-0">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">Gemini ile akıllı ayrıştırma</p>
                <p className="text-xs leading-relaxed text-indigo-100/80 mt-0.5">
                  Doğal dildeki notlarınızı önceliği ve tarihiyle anında göreve dönüştürün.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-[14px] bg-white/8 backdrop-blur-md border border-white/12 p-3.5">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-[10px] bg-teal-300/20 text-teal-200 shrink-0">
                <CalendarClock className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">Zamanında teslim odağı</p>
                <p className="text-xs leading-relaxed text-indigo-100/80 mt-0.5">
                  Yaklaşan ve geciken tarihleri ilk bakışta fark edin, hiçbir ayrıntıyı kaçırmayın.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs font-medium text-indigo-200/75 mt-10 tracking-wide">
          TaskMind — Zihniniz için düzenli, renkli çalışma alanı
        </p>
      </aside>

      {/* Right Form Column */}
      <main className="lg:col-span-6 flex items-center justify-center px-6 py-10 sm:px-10 lg:px-14">
        <div className="w-full max-w-[460px] tm-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
}
