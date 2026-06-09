import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Check,
  MessageCircle,
  PenLine,
  Sparkles,
  Store,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const features = [
  {
    icon: PenLine,
    title: "AI Copywriter",
    description:
      "Caption, deskripsi produk, dan hashtag yang siap dipakai untuk Instagram, TikTok, Shopee, atau WhatsApp.",
  },
  {
    icon: MessageCircle,
    title: "AI Balas Chat",
    description:
      "Balasan admin toko yang sopan, ramah, dan membantu calon pembeli yakin sebelum checkout.",
  },
  {
    icon: Camera,
    title: "AI Foto Produk ke Listing",
    description:
      "Analisis foto produk nyata untuk membuat judul listing, deskripsi, kategori, dan tips foto lebih menjual.",
  },
];

const pricing = [
  {
    name: "Gratis",
    price: "Rp0",
    description: "Untuk coba demo dan validasi kebutuhan toko.",
    features: ["Akses 3 alat AI", "Contoh input demo", "Tanpa kartu kredit"],
  },
  {
    name: "Basic",
    price: "Rp49rb",
    description: "Untuk toko kecil yang mulai rutin posting.",
    features: ["Copywriting harian", "Template balasan chat", "Riwayat lokal"],
  },
  {
    name: "Pro",
    price: "Rp99rb",
    description: "Untuk toko aktif yang butuh produksi konten cepat.",
    features: ["Output lebih banyak", "Analisis foto produk", "Prioritas model AI"],
    popular: true,
  },
  {
    name: "Bisnis",
    price: "Rp199rb",
    description: "Untuk tim toko dengan beberapa katalog produk.",
    features: ["Alur kerja tim", "Brand voice toko", "Dukungan onboarding"],
  },
];

export default function LandingPage() {
  return (
    <main className="bg-white text-copy">
      <header className="absolute left-0 right-0 top-0 z-30 px-4 pt-4 sm:px-6 lg:px-8">
        <div className="motion-drop mx-auto flex max-w-7xl items-center justify-between rounded-full border border-white/20 bg-ink/90 px-3 py-3 shadow-soft backdrop-blur-md sm:px-5">
          <Link href="/" className="flex items-center gap-3 text-white">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal shadow-lift">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="font-heading text-xl font-semibold sm:text-2xl">Lapak.AI</span>
          </Link>
          <Button
            asChild
            variant="outline"
            className="h-10 border-white/35 bg-white text-ink shadow-none hover:bg-card-tint sm:h-11"
          >
            <Link href="/app">Coba Gratis</Link>
          </Button>
        </div>
      </header>

      <section className="relative min-h-[94svh] overflow-hidden bg-white">
        <div className="hero-parallax-bg" aria-hidden="true" />
        <div className="hero-readable-scrim" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white via-white/85 to-transparent" />
        <div className="relative z-10 mx-auto flex min-h-[94svh] max-w-7xl flex-col justify-center px-4 pb-24 pt-32 sm:px-6 lg:px-8">
          <div className="motion-hero max-w-3xl text-ink">
            <Badge variant="gold" className="shadow-lift">
              SaaS AI untuk UMKM Indonesia
            </Badge>
            <h1 className="mt-6 font-heading text-6xl font-semibold leading-[0.95] tracking-normal text-ink drop-shadow-[0_2px_16px_rgba(255,255,255,0.72)] sm:text-7xl lg:text-8xl">
              Lapak.AI
            </h1>
            <p className="mt-5 max-w-2xl font-heading text-3xl font-semibold text-navy-2 drop-shadow-[0_1px_12px_rgba(255,255,255,0.86)] sm:text-4xl">
              Asisten AI untuk Toko Online
            </p>
            <p className="mt-6 max-w-2xl text-base font-medium leading-8 text-copy drop-shadow-[0_1px_10px_rgba(255,255,255,0.88)] sm:text-lg">
              Buat konten promosi, balas chat calon pembeli, dan ubah foto produk
              menjadi listing marketplace tanpa ribet. Semua UI berbahasa Indonesia.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/app">
                  Coba Gratis
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-ink/15 bg-white/80 text-ink shadow-lift backdrop-blur hover:border-teal/40 hover:bg-white"
              >
                <a href="#pricing">Lihat Pricing</a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 -mt-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.title}
                className="motion-rise bg-white transition duration-300 hover:-translate-y-1 hover:shadow-soft"
                style={{ animationDelay: `${140 + index * 90}ms` }}
              >
                <CardHeader>
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-teal/12 text-deep-teal">
                    <Icon className="h-6 w-6" />
                  </span>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <Badge>Untuk pemilik toko online</Badge>
            <h2 className="mt-4 font-heading text-4xl font-semibold leading-tight text-ink sm:text-5xl">
              Produksi konten toko jadi lebih cepat dan konsisten.
            </h2>
            <p className="mt-5 text-base leading-8 text-muted">
              Lapak.AI dirancang untuk alur kerja harian UMKM: input produk,
              klik buat, salin hasil, lalu langsung pakai di kanal jualan.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              "Server-side OpenRouter, API key tidak bocor ke client",
              "Tidak perlu database untuk MVP demo",
              "Loading, error state, dan tombol salin di tiap fitur",
              "Responsive untuk rekaman video mobile-first",
            ].map((item, index) => (
              <div
                key={item}
                className="motion-rise flex gap-3 rounded-2xl bg-card-tint p-5 transition duration-300 hover:-translate-y-1 hover:bg-teal/10"
                style={{ animationDelay: `${220 + index * 80}ms` }}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal text-white">
                  <Check className="h-4 w-4" />
                </span>
                <p className="text-sm font-semibold leading-6 text-copy">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="bg-[#F8FCFB] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <Badge variant="navy">Pricing</Badge>
            <h2 className="mt-4 font-heading text-4xl font-semibold text-ink sm:text-5xl">
              Paket simpel untuk toko yang sedang bertumbuh.
            </h2>
            <p className="mt-5 text-base leading-8 text-muted">
              MVP ini belum mengaktifkan login dan pembayaran. Tombol Coba Gratis
              langsung membuka dashboard demo.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {pricing.map((plan, index) => (
              <Card
                key={plan.name}
                className={
                  plan.popular
                    ? "motion-rise relative border-teal bg-white shadow-soft transition duration-300 hover:-translate-y-1"
                    : "motion-rise bg-white transition duration-300 hover:-translate-y-1 hover:shadow-soft"
                }
                style={{ animationDelay: `${160 + index * 80}ms` }}
              >
                {plan.popular ? (
                  <div className="absolute right-5 top-5">
                    <Badge variant="gold">Terlaris</Badge>
                  </div>
                ) : null}
                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <div className="pt-2 font-heading text-4xl font-semibold text-ink">
                    {plan.price}
                    <span className="font-sans text-sm font-medium text-muted">/bulan</span>
                  </div>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {plan.features.map((item) => (
                      <li key={item} className="flex gap-3 text-sm leading-6 text-copy">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-teal" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Button asChild variant={plan.popular ? "default" : "outline"} className="mt-6 w-full">
                    <Link href="/app">{plan.name === "Gratis" ? "Coba Gratis" : "Pilih Paket"}</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-ink px-4 py-10 text-white sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal">
              <Store className="h-5 w-5" />
            </span>
            <div>
              <p className="font-heading text-2xl font-semibold">Lapak.AI</p>
              <p className="text-sm text-white/65">Asisten AI untuk Toko Online</p>
            </div>
          </div>
          <p className="text-sm text-white/65">Dibuat untuk demo SaaS UMKM Indonesia.</p>
        </div>
      </footer>
    </main>
  );
}
