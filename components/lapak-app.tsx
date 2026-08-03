"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Bot,
  Camera,
  CheckCircle2,
  ClipboardList,
  ImagePlus,
  Loader2,
  MessageCircle,
  PenLine,
  Send,
  Sparkles,
  Store,
  UploadCloud,
  Wand2,
  type LucideIcon,
} from "lucide-react";
import {
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton } from "@/components/copy-button";
import { MarkdownInline, MarkdownText } from "@/components/markdown-text";
import { cn } from "@/lib/utils";

type ToolId = "copywriter" | "chat" | "listing";

type Tool = {
  id: ToolId;
  label: string;
  description: string;
  icon: LucideIcon;
};

const tools: Tool[] = [
  {
    id: "copywriter",
    label: "Copywriter",
    description: "Caption, deskripsi, dan hashtag siap posting.",
    icon: PenLine,
  },
  {
    id: "chat",
    label: "Balas Chat",
    description: "Balasan admin toko yang ramah dan closing.",
    icon: MessageCircle,
  },
  {
    id: "listing",
    label: "Foto Produk",
    description: "Analisis foto menjadi listing marketplace.",
    icon: Camera,
  },
];

async function postJson<T>(url: string, payload: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      typeof data.error === "string"
        ? data.error
        : "Lapak.AI belum bisa memproses permintaan ini.",
    );
  }

  return data as T;
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Foto gagal dibaca."));
    reader.readAsDataURL(file);
  });
}

function FieldGroup({ children }: { children: React.ReactNode }) {
  return <div className="space-y-2">{children}</div>;
}

function ErrorMessage({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
      {message}
    </div>
  );
}

function LoadingLine({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 text-sm font-semibold text-muted">
      <Loader2 className="h-4 w-4 animate-spin text-teal" />
      {label}
    </div>
  );
}

type CopyForm = {
  productName: string;
  category: string;
  strengths: string;
  tone: string;
  platform: string;
};

type CopyOutput = {
  captions: string[];
  description: string;
  hashtags: string[];
  model?: string;
};

const copyExample: CopyForm = {
  productName: "Sambal Bawang Bu Rini",
  category: "Makanan rumahan",
  strengths:
    "Pedas gurih, dibuat harian, pakai cabai segar, tanpa pengawet, cocok untuk nasi hangat dan lauk apa saja.",
  tone: "Persuasif",
  platform: "Instagram",
};

function copyOutputText(output: CopyOutput) {
  return [
    "Caption:",
    ...output.captions.map((caption, index) => `${index + 1}. ${caption}`),
    "",
    "Deskripsi:",
    output.description,
    "",
    "Hashtag:",
    output.hashtags.join(" "),
  ].join("\n");
}

function CopywriterTool() {
  const [form, setForm] = useState<CopyForm>({
    productName: "",
    category: "",
    strengths: "",
    tone: "Santai",
    platform: "Instagram",
  });
  const [output, setOutput] = useState<CopyOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  function updateField(field: keyof CopyForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(undefined);

    try {
      const data = await postJson<CopyOutput>("/api/generate/copy", form);
      setOutput(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Konten gagal dibuat.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-teal/12 text-deep-teal">
              <Wand2 className="h-5 w-5" />
            </span>
            <div>
              <CardTitle>AI Copywriter</CardTitle>
              <CardDescription>Buat konten jualan yang siap dipakai.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <FieldGroup>
                <Label htmlFor="productName">Nama produk</Label>
                <Input
                  id="productName"
                  value={form.productName}
                  onChange={(event) => updateField("productName", event.target.value)}
                  placeholder="Contoh: Sambal Bawang Bu Rini"
                />
              </FieldGroup>
              <FieldGroup>
                <Label htmlFor="category">Kategori</Label>
                <Input
                  id="category"
                  value={form.category}
                  onChange={(event) => updateField("category", event.target.value)}
                  placeholder="Makanan, fashion, skincare..."
                />
              </FieldGroup>
            </div>
            <FieldGroup>
              <Label htmlFor="strengths">Fitur/keunggulan</Label>
              <Textarea
                id="strengths"
                value={form.strengths}
                onChange={(event) => updateField("strengths", event.target.value)}
                placeholder="Tulis bahan, manfaat, keunikan, promo, atau alasan produk layak dibeli."
              />
            </FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <FieldGroup>
                <Label htmlFor="tone">Tone</Label>
                <select
                  id="tone"
                  value={form.tone}
                  onChange={(event) => updateField("tone", event.target.value)}
                  className="h-11 w-full rounded-2xl border border-ink/10 bg-white px-4 text-sm font-medium text-copy shadow-sm focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20"
                >
                  {["Santai", "Profesional", "Lucu", "Persuasif"].map((tone) => (
                    <option key={tone}>{tone}</option>
                  ))}
                </select>
              </FieldGroup>
              <FieldGroup>
                <Label htmlFor="platform">Platform target</Label>
                <select
                  id="platform"
                  value={form.platform}
                  onChange={(event) => updateField("platform", event.target.value)}
                  className="h-11 w-full rounded-2xl border border-ink/10 bg-white px-4 text-sm font-medium text-copy shadow-sm focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20"
                >
                  {["Instagram", "TikTok", "Shopee", "WhatsApp"].map((platform) => (
                    <option key={platform}>{platform}</option>
                  ))}
                </select>
              </FieldGroup>
            </div>
            <ErrorMessage message={error} />
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button type="submit" disabled={loading} className="sm:flex-1">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Buat Konten
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setForm(copyExample);
                  setOutput(null);
                  setError(undefined);
                }}
              >
                Isi contoh
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <section className="rounded-2xl border border-ink/10 bg-card-tint/80 p-5 shadow-lift">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-ink">Output</h2>
            <p className="text-sm text-muted">Kartu konten siap disalin untuk demo.</p>
          </div>
          {output ? <CopyButton text={copyOutputText(output)} /> : null}
        </div>
        {loading ? <LoadingLine label="Lapak.AI sedang menulis konten..." /> : null}
        {!loading && !output ? (
          <div className="rounded-2xl border border-dashed border-teal/40 bg-white p-6 text-sm leading-6 text-muted">
            Hasil caption, deskripsi, dan hashtag akan tampil di sini setelah dibuat.
          </div>
        ) : null}
        {output ? (
          <div className="space-y-4">
            {output.captions.map((caption, index) => (
              <article key={caption} className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Badge>Caption {index + 1}</Badge>
                  <CopyButton text={caption} label="Salin caption" />
                </div>
                <MarkdownText text={caption} className="text-sm leading-6 text-copy" />
              </article>
            ))}
            <article className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between gap-2">
                <Badge variant="navy">Deskripsi Produk</Badge>
                <CopyButton text={output.description} label="Salin deskripsi" />
              </div>
              <MarkdownText text={output.description} className="text-sm leading-6 text-copy" />
            </article>
            <article className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between gap-2">
                <Badge variant="teal">Hashtag</Badge>
                <CopyButton text={output.hashtags.join(" ")} label="Salin hashtag" />
              </div>
              <div className="flex flex-wrap gap-2">
                {output.hashtags.map((tag) => (
                  <span key={tag} className="rounded-full bg-card-tint px-3 py-1 text-sm font-semibold text-deep-teal">
                    {tag}
                  </span>
                ))}
              </div>
            </article>
            {output.model ? <p className="text-xs font-medium text-muted">Model: {output.model}</p> : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}

type StoreContext = {
  storeName: string;
  products: string;
  operations: string;
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type ReplyOutput = {
  reply: string;
  model?: string;
};

const contextExample: StoreContext = {
  storeName: "Dapur Bu Rini",
  products:
    "Sambal Bawang 150gr Rp35.000, Sambal Teri 150gr Rp39.000, paket 3 jar Rp99.000. Semua dibuat harian dan tahan 2 minggu di kulkas.",
  operations:
    "Kirim via JNE/J&T/GoSend dari Bandung. Transfer bank, QRIS, dan COD khusus area dekat toko. Order sebelum jam 15.00 dikirim hari yang sama.",
};

const emptyContext: StoreContext = {
  storeName: "",
  products: "",
  operations: "",
};

function getInitialContext() {
  if (typeof window === "undefined") return emptyContext;

  const saved = window.localStorage.getItem("lapak-ai-store-context");
  if (!saved) return emptyContext;

  try {
    return JSON.parse(saved) as StoreContext;
  } catch {
    window.localStorage.removeItem("lapak-ai-store-context");
    return emptyContext;
  }
}

function ChatTool() {
  const [context, setContext] = useState<StoreContext>(getInitialContext);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    window.localStorage.setItem("lapak-ai-store-context", JSON.stringify(context));
  }, [context]);

  function updateContext(field: keyof StoreContext, value: string) {
    setContext((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!input.trim()) return;

    const outgoing: ChatMessage[] = [...messages, { role: "user", content: input.trim() }];
    setMessages(outgoing);
    setInput("");
    setLoading(true);
    setError(undefined);

    try {
      const data = await postJson<ReplyOutput>("/api/generate/reply", {
        context,
        messages: outgoing,
      });
      setMessages([...outgoing, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Balasan gagal dibuat.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-teal/12 text-deep-teal">
              <Store className="h-5 w-5" />
            </span>
            <div>
              <CardTitle>Konteks Toko</CardTitle>
              <CardDescription>Disimpan di browser untuk sesi demo berikutnya.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <FieldGroup>
            <Label htmlFor="storeName">Nama toko</Label>
            <Input
              id="storeName"
              value={context.storeName}
              onChange={(event) => updateContext("storeName", event.target.value)}
              placeholder="Contoh: Dapur Bu Rini"
            />
          </FieldGroup>
          <FieldGroup>
            <Label htmlFor="products">Produk & harga</Label>
            <Textarea
              id="products"
              value={context.products}
              onChange={(event) => updateContext("products", event.target.value)}
              placeholder="Tuliskan produk, ukuran, harga, bonus, stok, atau paket hemat."
            />
          </FieldGroup>
          <FieldGroup>
            <Label htmlFor="operations">Info pengiriman/pembayaran</Label>
            <Textarea
              id="operations"
              value={context.operations}
              onChange={(event) => updateContext("operations", event.target.value)}
              placeholder="Kurir, kota asal, jam kirim, metode bayar, COD, dan aturan toko."
            />
          </FieldGroup>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => {
              setContext(contextExample);
              setInput("Kak, sambalnya pedas banget tidak? Kalau beli 3 ada diskon?");
              setMessages([]);
              setError(undefined);
            }}
          >
            Isi contoh
          </Button>
        </CardContent>
      </Card>

      <section className="flex min-h-[620px] flex-col rounded-2xl border border-ink/10 bg-white shadow-soft">
        <div className="border-b border-ink/10 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl font-semibold text-ink">Balas Chat</h2>
              <p className="text-sm text-muted">AI membalas sebagai admin toko yang ramah.</p>
            </div>
            <Badge variant="teal">Balasan otomatis oleh Lapak.AI</Badge>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto bg-card-tint/50 p-5">
          {messages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-teal/40 bg-white p-6 text-sm leading-6 text-muted">
              Isi konteks toko, ketik pesan calon pembeli, lalu Lapak.AI akan membuat balasan
              yang sopan dan mendorong closing.
            </div>
          ) : null}
          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={cn(
                "max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm",
                message.role === "user"
                  ? "ml-auto bg-ink text-white"
                  : "mr-auto bg-white text-copy",
              )}
            >
              {message.role === "assistant" ? (
                <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-deep-teal">
                  <Bot className="h-3.5 w-3.5" />
                  Balasan otomatis oleh Lapak.AI
                </div>
              ) : null}
              {message.role === "assistant" ? (
                <MarkdownText text={message.content} />
              ) : (
                <p className="whitespace-pre-line">{message.content}</p>
              )}
              {message.role === "assistant" ? (
                <div className="mt-3">
                  <CopyButton text={message.content} label="Salin balasan" />
                </div>
              ) : null}
            </div>
          ))}
          {loading ? <LoadingLine label="Lapak.AI sedang menyusun balasan..." /> : null}
          <ErrorMessage message={error} />
        </div>

        <form className="border-t border-ink/10 p-4" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Tulis pesan calon pembeli..."
              className="min-h-12 flex-1"
            />
            <Button type="submit" disabled={loading} className="sm:w-auto">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Kirim
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}

type ListingImage = {
  dataUrl: string;
  mimeType: string;
  name: string;
};

type ListingOutput = {
  title: string;
  description: string;
  category: string;
  tips: string[];
  model?: string;
};

function listingOutputText(output: ListingOutput) {
  return [
    `Judul: ${output.title}`,
    "",
    `Kategori: ${output.category}`,
    "",
    "Deskripsi:",
    output.description,
    "",
    "Tips foto:",
    ...output.tips.map((tip, index) => `${index + 1}. ${tip}`),
  ].join("\n");
}

function ListingTool() {
  const [image, setImage] = useState<ListingImage | null>(null);
  const [dragging, setDragging] = useState(false);
  const [output, setOutput] = useState<ListingOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [sampleLoading, setSampleLoading] = useState(false);
  const [error, setError] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file?: File) {
    if (!file) return;
    setError(undefined);
    setOutput(null);

    if (!file.type.startsWith("image/")) {
      setError("Pilih file foto produk dengan format gambar.");
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setError("Ukuran foto maksimal 4 MB agar demo tetap cepat.");
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setImage({ dataUrl, mimeType: file.type || "image/jpeg", name: file.name });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Foto gagal dibaca.");
    }
  }

  async function handleAnalyze() {
    if (!image) {
      setError("Upload foto produk terlebih dahulu.");
      return;
    }

    setLoading(true);
    setError(undefined);

    try {
      const data = await postJson<ListingOutput>("/api/generate/listing", {
        imageBase64: image.dataUrl,
        mimeType: image.mimeType,
      });
      setOutput(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Listing gagal dibuat.");
    } finally {
      setLoading(false);
    }
  }

  async function loadSamplePhoto() {
    setSampleLoading(true);
    setError(undefined);

    try {
      const response = await fetch("/lapak-hero.png");
      const blob = await response.blob();
      const file = new File([blob], "contoh-produk-lapak-ai.png", {
        type: blob.type || "image/png",
      });
      await handleFile(file);
    } catch {
      setError("Foto contoh belum tersedia. Upload foto produk sendiri dulu ya.");
    } finally {
      setSampleLoading(false);
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    void handleFile(event.dataTransfer.files[0]);
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    void handleFile(event.target.files?.[0]);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-teal/12 text-deep-teal">
              <ImagePlus className="h-5 w-5" />
            </span>
            <div>
              <CardTitle>Foto Produk ke Listing</CardTitle>
              <CardDescription>
                Menganalisis foto untuk membuat listing, bukan mengedit foto.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
          <div
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") inputRef.current?.click();
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cn(
              "flex min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-card-tint/70 p-6 text-center transition",
              dragging ? "border-teal bg-teal/10" : "border-teal/35 hover:border-teal",
            )}
          >
            {image ? (
              <div className="space-y-4">
                <Image
                  src={image.dataUrl}
                  alt="Preview foto produk"
                  width={640}
                  height={420}
                  unoptimized
                  className="mx-auto max-h-64 rounded-2xl object-contain shadow-lift"
                />
                <div>
                  <p className="text-sm font-semibold text-copy">{image.name}</p>
                  <p className="text-xs text-muted">Klik untuk mengganti foto.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-deep-teal shadow-lift">
                  <UploadCloud className="h-7 w-7" />
                </span>
                <div>
                  <p className="font-semibold text-copy">Tarik foto produk ke sini</p>
                  <p className="mt-1 text-sm text-muted">atau klik untuk upload 1 foto.</p>
                </div>
              </div>
            )}
          </div>
          <ErrorMessage message={error} />
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button type="button" onClick={handleAnalyze} disabled={loading || !image} className="sm:flex-1">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Buat Listing
            </Button>
            <Button type="button" variant="outline" onClick={loadSamplePhoto} disabled={sampleLoading}>
              {sampleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ClipboardList className="h-4 w-4" />}
              Isi contoh
            </Button>
          </div>
        </CardContent>
      </Card>

      <section className="rounded-2xl border border-ink/10 bg-card-tint/80 p-5 shadow-lift">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-ink">Listing</h2>
            <p className="text-sm text-muted">Judul, kategori, deskripsi, dan tips foto.</p>
          </div>
          {output ? <CopyButton text={listingOutputText(output)} /> : null}
        </div>
        {loading ? <LoadingLine label="Lapak.AI sedang membaca foto..." /> : null}
        {!loading && !output ? (
          <div className="rounded-2xl border border-dashed border-teal/40 bg-white p-6 text-sm leading-6 text-muted">
            Setelah foto dianalisis, listing marketplace akan tampil di sini.
          </div>
        ) : null}
        {output ? (
          <div className="space-y-4">
            <article className="rounded-2xl bg-white p-5 shadow-sm">
              <Badge variant="gold">Judul Listing</Badge>
              <h3 className="mt-3 font-heading text-3xl font-semibold leading-tight text-ink">
                <MarkdownInline text={output.title} />
              </h3>
            </article>
            <article className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="mb-2 flex items-center justify-between gap-2">
                <Badge>Kategori</Badge>
                <CopyButton text={output.category} label="Salin kategori" />
              </div>
              <p className="font-semibold text-copy">
                <MarkdownInline text={output.category} />
              </p>
            </article>
            <article className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="mb-2 flex items-center justify-between gap-2">
                <Badge variant="navy">Deskripsi</Badge>
                <CopyButton text={output.description} label="Salin deskripsi" />
              </div>
              <MarkdownText text={output.description} className="text-sm leading-6 text-copy" />
            </article>
            <article className="rounded-2xl bg-white p-5 shadow-sm">
              <Badge variant="teal">Tips Foto</Badge>
              <ol className="mt-3 space-y-3 text-sm leading-6 text-copy">
                {output.tips.map((tip, index) => (
                  <li key={tip} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-card-tint text-xs font-bold text-deep-teal">
                      {index + 1}
                    </span>
                    <span>
                      <MarkdownInline text={tip} />
                    </span>
                  </li>
                ))}
              </ol>
            </article>
            {output.model ? <p className="text-xs font-medium text-muted">Model: {output.model}</p> : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}

export function LapakApp() {
  const [activeTool, setActiveTool] = useState<ToolId>("copywriter");
  const active = tools.find((tool) => tool.id === activeTool) ?? tools[0];

  return (
    <main className="min-h-screen bg-[#F8FCFB] text-copy">
      <header className="border-b border-ink/10 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-deep-teal">
              <ArrowLeft className="h-4 w-4" />
              Landing
            </Link>
            {/* <Badge variant="gold">Mode Demo</Badge> */}
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-white">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="font-heading text-2xl font-semibold text-ink">Lapak.AI</p>
              <p className="text-xs font-medium text-muted">Asisten AI untuk Toko Online</p>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[280px_1fr] lg:px-8">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <nav className="grid gap-3 rounded-2xl border border-ink/10 bg-white p-3 shadow-soft">
            {tools.map((tool) => {
              const Icon = tool.icon;
              const activeState = tool.id === activeTool;
              return (
                <button
                  type="button"
                  key={tool.id}
                  onClick={() => setActiveTool(tool.id)}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-2xl p-4 text-left transition",
                    activeState
                      ? "bg-ink text-white shadow-lift"
                      : "bg-white text-copy hover:bg-card-tint",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                      activeState ? "bg-teal text-white" : "bg-teal/12 text-deep-teal",
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-semibold">{tool.label}</span>
                    <span className={cn("mt-1 block text-xs leading-5", activeState ? "text-white/75" : "text-muted")}>
                      {tool.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="space-y-6">
          <div className="rounded-2xl bg-ink p-6 text-white shadow-soft">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <Badge variant="teal">Dashboard</Badge>
                <h1 className="mt-3 font-heading text-4xl font-semibold leading-tight">
                  {active.label}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75">
                  {active.description} Semua output dibuat dari API OpenRouter lewat route handler server-side.
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
                <CheckCircle2 className="h-5 w-5 text-teal" />
                Bahasa Indonesia
              </div>
            </div>
          </div>

          {activeTool === "copywriter" ? <CopywriterTool /> : null}
          {activeTool === "chat" ? <ChatTool /> : null}
          {activeTool === "listing" ? <ListingTool /> : null}
        </section>
      </div>
    </main>
  );
}
