import { motion } from "motion/react";
import { useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { CATEGORIES, DIETARY } from "../../data/seed";
import { spring } from "../../lib/motion";
import { useStore } from "../../store/store";
import { useUI } from "../../store/ui";
import type { ArtPreset, CategoryId, DietaryTag, DishImage, MediaLoop, MenuItem } from "../../types";
import { Dialog, DialogClose } from "../ui/Dialog";
import { ART_PRESETS, DishArt } from "../ui/DishArt";
import { UploadIcon } from "../ui/Icons";
import { Switch } from "../ui/Switch";
import { DemoBadge } from "../ui/Tags";

const MAX_UPLOAD = 1.5 * 1024 * 1024;

interface Props {
  open: boolean;
  /** null = create a new product. */
  item: MenuItem | null;
  onClose: () => void;
}

export function ProductForm({ open, item, onClose }: Props) {
  const titleId = useId();
  return (
    <Dialog open={open} onClose={onClose} labelledBy={titleId} variant="drawer" width="max-w-[560px]">
      <FormBody key={item?.id ?? "new"} item={item} titleId={titleId} onClose={onClose} />
    </Dialog>
  );
}

type ImageMode = "preset" | "url" | "upload";
type Errors = Partial<Record<"name" | "price" | "prep" | "note" | "description" | "image" | "loop", string>>;

/** Infer the loop kind from the URL: .mp4 / .webm → video, anything else → gif. */
function loopFromUrl(src: string): MediaLoop {
  return { src, kind: /\.(mp4|webm|mov)(\?|#|$)/i.test(src) ? "video" : "gif" };
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 40);
}

function FormBody({ item, titleId, onClose }: { item: MenuItem | null; titleId: string; onClose: () => void }) {
  const { upsertItem } = useStore();
  const { notify } = useUI();
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(item?.name ?? "");
  const [category, setCategory] = useState<CategoryId>(item?.category ?? "tandoor");
  const [price, setPrice] = useState(item ? String(Math.round(item.price / 100)) : "");
  const [note, setNote] = useState(item?.note ?? "");
  const [ingredients, setIngredients] = useState(item?.ingredients.join(", ") ?? "");
  const [loopUrl, setLoopUrl] = useState(item?.loop?.src.startsWith("data:") ? "" : (item?.loop?.src ?? ""));
  const [description, setDescription] = useState(item?.description ?? "");
  const [tags, setTags] = useState<DietaryTag[]>(item?.tags ?? []);
  const [prep, setPrep] = useState(String(item?.prepMinutes ?? 15));
  const [available, setAvailable] = useState(item?.available ?? true);
  const [spiceAdjustable, setSpiceAdjustable] = useState(item?.spiceAdjustable ?? false);
  const [featured, setFeatured] = useState(item?.featured ?? false);

  const [mode, setMode] = useState<ImageMode>(item?.image.kind ?? "preset");
  const [preset, setPreset] = useState<ArtPreset>(item?.image.kind === "preset" ? item.image.preset : "thali");
  const [url, setUrl] = useState(item?.image.kind === "url" ? item.image.src : "");
  const [upload, setUpload] = useState<{ src: string; name?: string } | null>(item?.image.kind === "upload" ? { src: item.image.src, name: item.image.name } : null);

  // Validate live once the user has tried to submit, so fixed fields clear immediately.
  const [submitted, setSubmitted] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const image: DishImage =
    mode === "url" && url.trim()
      ? { kind: "url", src: url.trim() }
      : mode === "upload" && upload
        ? { kind: "upload", src: upload.src, name: upload.name }
        : { kind: "preset", preset };

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFileError("That file isn't an image.");
      return;
    }
    if (file.size > MAX_UPLOAD) {
      setFileError("Choose an image under 1.5 MB — demo data lives in this browser's storage.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setUpload({ src: String(reader.result), name: file.name });
      setFileError(null);
    };
    reader.readAsDataURL(file);
  };

  const validate = (): Errors => {
    const er: Errors = {};
    if (!name.trim()) er.name = "Give the dish a name.";
    const p = Number(price);
    if (!price || Number.isNaN(p) || p <= 0) er.price = "Enter a price above ₹0.";
    else if (p > 5000) er.price = "Keep it under ₹5,000 for the demo.";
    const m = Number(prep);
    if (!Number.isInteger(m) || m < 1 || m > 180) er.prep = "Prep time should be 1–180 minutes.";
    const words = note.trim().split(/\s+/).filter(Boolean).length;
    if (!note.trim()) er.note = "Add a short tasting note for the menu card.";
    else if (words > 6) er.note = `Keep it to 6 words or fewer (now ${words}).`;
    if (!description.trim()) er.description = "A sentence or two helps guests choose.";
    if (loopUrl.trim() && !/^https?:\/\/\S+$/i.test(loopUrl.trim())) er.loop = "Loop URL must start with http(s)://";
    if (mode === "url" && !/^https?:\/\/\S+$/i.test(url.trim())) er.image = "Paste a full image URL starting with http(s)://";
    if (mode === "upload" && !upload) er.image = "Choose an image file to upload.";
    return er;
  };

  const errors: Errors = { ...(submitted ? validate() : {}), ...(mode === "upload" && fileError ? { image: fileError } : {}) };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er = validate();
    setSubmitted(true);
    const firstKey = Object.keys(er)[0];
    if (firstKey) {
      document.getElementById(id(firstKey))?.focus();
      return;
    }
    const next: MenuItem = {
      id: item?.id ?? `${slugify(name) || "dish"}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
      category,
      price: Math.round(Number(price) * 100),
      note: note.trim(),
      description: description.trim(),
      ingredients: ingredients.split(",").map((x) => x.trim()).filter(Boolean),
      loop: loopUrl.trim() ? loopFromUrl(loopUrl.trim()) : undefined,
      tags,
      prepMinutes: Number(prep),
      image,
      available,
      spiceAdjustable,
      featured,
      createdAt: item?.createdAt ?? Date.now(),
    };
    upsertItem(next);
    notify(item ? `Saved “${next.name}” — live on the storefront` : `Added “${next.name}” to the menu`);
    onClose();
  };

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <p id={`${id(k)}-err`} className="mt-1.5 text-[13px] text-accent">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: keyof Errors) => ({ "aria-invalid": errors[k] ? ("true" as const) : undefined, "aria-describedby": errors[k] ? `${id(k)}-err` : undefined });

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-line px-6 py-5">
        <div>
          <DemoBadge>Menu manager</DemoBadge>
          <h2 id={titleId} className="mt-1.5 text-[24px] font-normal">
            {item ? "Edit product" : "Add a new product"}
          </h2>
        </div>
        <DialogClose onClick={onClose} />
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
        <div>
          <label htmlFor={id("name")} className="field-label">
            Name
          </label>
          <input id={id("name")} className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Amritsari Fish Fry" {...aria("name")} />
          {err("name")}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor={id("category")} className="field-label">
              Category
            </label>
            <select id={id("category")} className="field" value={category} onChange={(e) => setCategory(e.target.value as CategoryId)}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={id("price")} className="field-label">
              Price (₹)
            </label>
            <input id={id("price")} className="field tnum" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} placeholder="420" {...aria("price")} />
            {err("price")}
          </div>
          <div>
            <label htmlFor={id("prep")} className="field-label">
              Prep (min)
            </label>
            <input id={id("prep")} className="field tnum" inputMode="numeric" value={prep} onChange={(e) => setPrep(e.target.value.replace(/\D/g, ""))} {...aria("prep")} />
            {err("prep")}
          </div>
        </div>

        <div>
          <label htmlFor={id("note")} className="field-label">
            Tasting note <span className="text-ink-faint">(menu card, ≤ 6 words)</span>
          </label>
          <input id={id("note")} className="field" maxLength={48} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ajwain batter, mustard, lime" {...aria("note")} />
          {err("note")}
        </div>

        <div>
          <label htmlFor={id("description")} className="field-label">
            Full description <span className="text-ink-faint">(dish drawer)</span>
          </label>
          <textarea id={id("description")} className="field min-h-[96px] resize-y" maxLength={280} value={description} onChange={(e) => setDescription(e.target.value)} {...aria("description")} />
          {err("description")}
        </div>

        <div>
          <label htmlFor={id("ingredients")} className="field-label">
            Ingredients <span className="text-ink-faint">(comma-separated)</span>
          </label>
          <input id={id("ingredients")} className="field" value={ingredients} onChange={(e) => setIngredients(e.target.value)} placeholder="Basa, besan, ajwain, mustard oil" />
        </div>

        <fieldset>
          <legend className="field-label">Dietary tags</legend>
          <div className="flex flex-wrap gap-2">
            {DIETARY.map((d) => {
              const on = tags.includes(d.id);
              return (
                <label key={d.id} className={`chip cursor-pointer border !py-1.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${on ? "border-accent/50 bg-accent-soft !text-accent-deep" : "border-line"}`}>
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => setTags((t) => (on ? t.filter((x) => x !== d.id) : [...t, d.id]))} />
                  {d.label}
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="field-label">Image</legend>
          <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
            <div className="aspect-square overflow-hidden rounded-2xl border border-line">
              <DishArt image={image} alt="Image preview" />
            </div>
            <div>
              <div className="inline-flex rounded-full border border-line bg-cream/70 p-1" role="radiogroup" aria-label="Image source">
                {(["preset", "url", "upload"] as ImageMode[]).map((m) => (
                  <label key={m} className={`relative cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${mode === m ? "text-cream" : "text-ink-soft"}`}>
                    <input type="radio" name={`${uid}-mode`} className="sr-only" checked={mode === m} onChange={() => { setMode(m); setFileError(null); }} />
                    {mode === m && <motion.span layoutId={`${uid}-mode-pill`} transition={spring.pill} className="absolute inset-0 rounded-full bg-ink" />}
                    <span className="relative">{m === "preset" ? "Preset art" : m === "url" ? "Image / GIF URL" : "Upload"}</span>
                  </label>
                ))}
              </div>

              <div className="mt-3">
                {mode === "preset" && (
                  <div className="grid grid-cols-6 gap-1.5" role="radiogroup" aria-label="Preset art">
                    {ART_PRESETS.map((p) => (
                      <label key={p.id} title={p.label} className={`relative aspect-square cursor-pointer overflow-hidden rounded-lg ring-offset-2 ring-offset-paper has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${preset === p.id ? "ring-2 ring-ink" : "opacity-80 hover:opacity-100"}`}>
                        <input type="radio" name={`${uid}-preset`} className="sr-only" checked={preset === p.id} onChange={() => setPreset(p.id)} aria-label={p.label} />
                        <DishArt image={{ kind: "preset", preset: p.id }} />
                      </label>
                    ))}
                  </div>
                )}
                {mode === "url" && (
                  <>
                    <label htmlFor={id("image")} className="sr-only">
                      Image or GIF URL
                    </label>
                    <input id={id("image")} className="field" type="url" placeholder="https://…/dish.jpg or .gif" value={url} onChange={(e) => setUrl(e.target.value)} {...aria("image")} />
                  </>
                )}
                {mode === "upload" && (
                  <div>
                    <input ref={fileRef} id={id("image")} type="file" accept="image/*" className="sr-only" onChange={onFile} {...aria("image")} />
                    <button type="button" className="btn btn-quiet btn-sm" onClick={() => fileRef.current?.click()}>
                      <UploadIcon width={15} height={15} /> {upload ? "Replace image" : "Choose image"}
                    </button>
                    {upload?.name && <p className="mt-2 truncate text-[12.5px] text-ink-faint">{upload.name}</p>}
                    <p className="mt-1 text-[12px] text-ink-faint">JPG, PNG, WebP or GIF · read locally with FileReader · max 1.5 MB</p>
                  </div>
                )}
                {err("image")}
              </div>
            </div>
          </div>
        </fieldset>

        <div>
          <label htmlFor={id("loop")} className="field-label">
            Motion loop <span className="text-ink-faint">(optional · GIF, MP4 or WebM URL)</span>
          </label>
          <input id={id("loop")} className="field" type="url" placeholder="https://…/tadka-loop.mp4" value={loopUrl} onChange={(e) => setLoopUrl(e.target.value)} {...aria("loop")} />
          {err("loop")}
          <p className="mt-1.5 text-[12px] text-ink-faint">
            Lazy-loaded over the still image in the hero and dish drawer once in view. Skipped for reduced motion and Save-Data. Keep it under ~2 MB; a short muted MP4 is far lighter than a GIF.
          </p>
        </div>

        <div className="divide-y divide-line rounded-2xl border border-line">
          {[
            { label: "Available tonight", hint: "Off = shown as sold out", checked: available, set: setAvailable },
            { label: "Offer spice levels", hint: "Mild / medium / hot in the dish detail", checked: spiceAdjustable, set: setSpiceAdjustable },
            { label: "Feature in hero", hint: "Shown as tonight's dish", checked: featured, set: setFeatured },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 px-4 py-3">
              <div>
                <p className="text-[14.5px] font-medium">{row.label}</p>
                <p className="text-[12.5px] text-ink-faint">{row.hint}</p>
              </div>
              <Switch checked={row.checked} onChange={row.set} label={row.label} hideLabel />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-line bg-paper-2/60 px-6 py-4">
        <button type="button" className="btn btn-quiet" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {item ? "Save changes" : "Add to menu"}
        </button>
      </div>
    </form>
  );
}
