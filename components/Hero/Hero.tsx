export default function Hero() {
  return (
    <section
      dir="rtl"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[720px] items-center justify-center overflow-hidden bg-[#080808] px-5 pb-24 pt-32 text-white md:min-h-[850px] md:px-16"
    >
      {/* Background effects */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.035] blur-[120px]" />

        <div className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />

        <span className="absolute -bottom-20 left-1/2 -translate-x-1/2 whitespace-nowrap font-serif text-[25vw] font-black tracking-[-0.09em] text-white/[0.025]">
          ADAGIO
        </span>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center text-center">

        {/* Eyebrow */}
        <div className="mb-9 flex items-center gap-3">
          <span className="h-px w-8 bg-white/40" />
          <span className="text-[11px] font-medium tracking-[0.25em] text-white/50 md:text-xs">
            WEAR YOUR MUSIC
          </span>
          <span className="h-px w-8 bg-white/40" />
        </div>

        {/* Main heading */}
        <h1
          id="hero-title"
          className="max-w-5xl text-balance font-gofteh text-[clamp(2.7rem,7.5vw,6.8rem)] font-black leading-[1.45] tracking-tight"
        >
          موسیقی‌ات را
          <br />
          <span className="text-white/45">
            زندگی کن،
          </span>
          <span className="relative mx-2 inline-block">
            بپوش
            <span className="absolute -bottom-1 right-0 h-[3px] w-full bg-white/70" />
          </span>
        </h1>

        {/* Description */}
        <p className="mt-8 max-w-xl text-sm leading-9 text-white/55 md:text-base md:leading-10">
          آداجیو، فراتر از یک برند پوشاک؛
          جایی برای پیوند هنر، موسیقی و استایل.
          برای آن‌هایی که موسیقی را فقط نمی‌شنوند،
          بلکه زندگی‌اش می‌کنند.
        </p>

        {/* Actions */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <a
            href="#categories"
            className="group flex h-14 items-center gap-5 bg-white px-7 text-sm font-bold text-black transition-all duration-300 hover:bg-white/85"
          >
            مشاهده کالکشن‌ها
            <span className="transition-transform duration-300 group-hover:-translate-x-1">
              ←
            </span>
          </a>

          <a
            href="#about"
            className="flex h-14 items-center border border-white/20 px-7 text-sm text-white/70 transition-colors hover:border-white/60 hover:text-white"
          >
            داستان آداجیو
          </a>
        </div>

        {/* Sound wave */}
        <div
          aria-hidden="true"
          className="mt-20 flex h-10 items-center justify-center gap-[5px] opacity-40"
        >
          {Array.from({ length: 41 }).map((_, i) => (
            <span
              key={i}
              className="w-[2px] rounded-full bg-white"
              style={{
                height: `${8 + Math.abs(Math.sin(i * 0.65)) * 27}px`,
              }}
            />
          ))}
        </div>

        {/* Bottom label */}
        <div className="mt-5 flex w-full max-w-5xl items-center justify-between border-t border-white/10 pt-5 text-[10px] tracking-widest text-white/35">
          <span>ADAGIO®</span>
          <span>ART · MUSIC · FASHION</span>
          <span>EST. 2024</span>
        </div>
      </div>
    </section>
  );
}
