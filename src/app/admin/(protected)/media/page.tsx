import { Eye, EyeOff, Film, ImageIcon, Plus, Save, Trash2, Upload } from "lucide-react";

import {
  createMediaAssetAction,
  removeMediaAssetAction,
  replaceMediaAssetFileAction,
  updateMediaAssetAction,
  uploadMediaAssetAction,
} from "@/server/actions/admin";
import { requireAdmin } from "@/server/auth/requireAdmin";
import { prisma } from "@/server/db";
import { getMediaMeta, getPublicMediaTags } from "@/lib/mediaTags";

export const dynamic = "force-dynamic";

const inputClass =
  "h-11 w-full rounded-xl border border-white/10 bg-black/35 px-3 text-sm text-white outline-none transition placeholder:text-white/28 focus:border-[rgba(var(--accent-rgb),0.55)] focus:bg-black/50";
const textareaClass =
  "min-h-24 w-full rounded-xl border border-white/10 bg-black/35 px-3 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-white/28 focus:border-[rgba(var(--accent-rgb),0.55)] focus:bg-black/50";
const labelClass = "text-[10px] font-bold uppercase tracking-[0.16em] text-white/48";
const panelClass = "rounded-[20px] border border-white/10 bg-white/[0.035] p-4";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="space-y-2">
      <div className={labelClass}>{label}</div>
      {children}
    </label>
  );
}

function ActionButton({ children, danger = false }: { children: React.ReactNode; danger?: boolean }) {
  return (
    <button
      type="submit"
      className={
        danger
          ? "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-red-400/25 bg-red-500/10 px-4 text-xs font-bold uppercase tracking-[0.12em] text-red-100 transition hover:bg-red-500/18"
          : "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[rgba(var(--accent-rgb),0.35)] bg-[rgba(var(--accent-rgb),0.13)] px-4 text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[rgba(var(--accent-rgb),0.22)]"
      }
    >
      {children}
    </button>
  );
}

function MediaPreview({ kind, src, alt }: { kind: string; src: string; alt: string | null }) {
  if (kind === "video") {
    return (
      <video
        src={src}
        muted
        playsInline
        preload="metadata"
        className="h-full w-full bg-black object-cover"
        aria-label={alt ?? "DriftX gallery video"}
      />
    );
  }

  return (
    <div
      className="h-full w-full bg-cover bg-center"
      role="img"
      aria-label={alt ?? "DriftX gallery image"}
      style={{ backgroundImage: "url('" + src.replace(/'/g, "%27") + "')" }}
    />
  );
}

function MetaFields({
  meta,
  tags,
}: {
  meta?: ReturnType<typeof getMediaMeta>;
  tags?: string[];
}) {
  return (
    <>
      <Field label="Title">
        <input name="title" defaultValue={meta?.title ?? ""} className={inputClass} placeholder="Red Bull partner" />
      </Field>
      <Field label="Label">
        <input name="label" defaultValue={meta?.label ?? ""} className={inputClass} placeholder="OFFICIAL PARTNER" />
      </Field>
      <Field label="Fit">
        <select name="fit" defaultValue={meta?.fit ?? "cover"} className={inputClass}>
          <option value="cover">Cover</option>
          <option value="contain">Contain</option>
        </select>
      </Field>
      <Field label="Tags">
        <input name="tags" defaultValue={getPublicMediaTags(tags).join(", ")} className={inputClass} placeholder="gallery, partner" />
      </Field>
      <div className="md:col-span-2">
        <Field label="Caption">
          <textarea name="caption" defaultValue={meta?.caption ?? ""} className={textareaClass} />
        </Field>
      </div>
      <div className="md:col-span-2">
        <Field label="Video poster path">
          <input name="poster" defaultValue={meta?.poster ?? ""} className={inputClass} placeholder="/media/gallery/covers/cover1.jpg" />
        </Field>
      </div>
    </>
  );
}

export default async function AdminMediaPage() {
  await requireAdmin();

  const assets = await prisma.mediaAsset.findMany({
    orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
  });

  const imageCount = assets.filter((asset) => asset.kind === "image" && asset.isActive).length;
  const videoCount = assets.filter((asset) => asset.kind === "video" && asset.isActive).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-mono text-2xl tracking-normal text-white">Media Control</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/65">
            Manage homepage gallery photos and videos. Active assets tagged with gallery appear on the public media section.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:min-w-[320px]">
          <div className={panelClass}>
            <div className={labelClass}>Active Photos</div>
            <div className="mt-2 font-mono text-2xl text-white">{imageCount}</div>
          </div>
          <div className={panelClass}>
            <div className={labelClass}>Active Videos</div>
            <div className="mt-2 font-mono text-2xl text-white">{videoCount}</div>
          </div>
        </div>
      </div>

      <section className="grid gap-5 xl:grid-cols-2">
        <form action={uploadMediaAssetAction} className="rounded-[22px] border border-[rgba(var(--accent-rgb),0.22)] bg-[rgba(var(--accent-rgb),0.05)] p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-white">
            <Upload className="h-4 w-4 text-[var(--accent)]" /> Upload Media
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="File">
              <input name="file" type="file" accept="image/*,video/mp4,video/webm,video/quicktime" required className="block w-full rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-sm text-white file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-black" />
            </Field>
            <Field label="Alt text">
              <input name="alt" required className={inputClass} placeholder="DriftX event poster" />
            </Field>
            <MetaFields />
            <label className="flex h-full min-h-11 items-center gap-3 rounded-xl border border-white/10 bg-black/25 px-3 text-sm text-white/70">
              <input name="isActive" type="checkbox" defaultChecked className="h-4 w-4 accent-[var(--accent)]" />
              Show on website
            </label>
          </div>
          <div className="mt-4">
            <ActionButton>
              <Upload className="h-4 w-4" /> Upload & Add
            </ActionButton>
          </div>
        </form>

        <form action={createMediaAssetAction} className="rounded-[22px] border border-white/10 bg-white/[0.035] p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-white">
            <Plus className="h-4 w-4 text-[var(--accent)]" /> Add Existing Path
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Kind">
              <select name="kind" defaultValue="image" className={inputClass}>
                <option value="image">Image</option>
                <option value="video">Video</option>
              </select>
            </Field>
            <Field label="Source path or URL">
              <input name="src" required className={inputClass} placeholder="/media/gallery/posters/red bull.webp" />
            </Field>
            <Field label="Alt text">
              <input name="alt" required className={inputClass} placeholder="DriftX partner poster" />
            </Field>
            <label className="flex h-full min-h-11 items-center gap-3 rounded-xl border border-white/10 bg-black/25 px-3 text-sm text-white/70">
              <input name="isActive" type="checkbox" defaultChecked className="h-4 w-4 accent-[var(--accent)]" />
              Show on website
            </label>
            <MetaFields />
          </div>
          <div className="mt-4">
            <ActionButton>
              <Plus className="h-4 w-4" /> Add Asset
            </ActionButton>
          </div>
        </form>
      </section>

      <section className="grid gap-4">
        {assets.map((asset) => {
          const meta = getMediaMeta(asset.tags);
          return (
            <article key={asset.id} className="overflow-hidden rounded-[22px] border border-white/10 bg-black/28">
              <div className="grid gap-0 lg:grid-cols-[260px_minmax(0,1fr)]">
                <div className="relative h-56 bg-black lg:h-full">
                  <MediaPreview kind={asset.kind} src={asset.src} alt={asset.alt} />
                  <div className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/60 px-3 py-1 text-xs text-white/72 backdrop-blur">
                    {asset.kind === "video" ? <Film className="h-3.5 w-3.5 text-[var(--accent)]" /> : <ImageIcon className="h-3.5 w-3.5 text-[var(--accent)]" />}
                    {asset.kind}
                  </div>
                  <div className="absolute right-3 top-3 inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/60 px-3 py-1 text-xs text-white/72 backdrop-blur">
                    {asset.isActive ? <Eye className="h-3.5 w-3.5 text-[var(--accent)]" /> : <EyeOff className="h-3.5 w-3.5 text-white/45" />}
                    {asset.isActive ? "Live" : "Hidden"}
                  </div>
                </div>

                <div className="p-5">
                  <form action={updateMediaAssetAction} className="grid gap-4 md:grid-cols-2">
                    <input type="hidden" name="id" value={asset.id} />
                    <Field label="Kind">
                      <select name="kind" defaultValue={asset.kind} className={inputClass}>
                        <option value="image">Image</option>
                        <option value="video">Video</option>
                      </select>
                    </Field>
                    <Field label="Source path or URL">
                      <input name="src" required defaultValue={asset.src} className={inputClass} />
                    </Field>
                    <Field label="Alt text">
                      <input name="alt" required defaultValue={asset.alt ?? ""} className={inputClass} />
                    </Field>
                    <label className="flex h-full min-h-11 items-center gap-3 rounded-xl border border-white/10 bg-black/25 px-3 text-sm text-white/70">
                      <input name="isActive" type="checkbox" defaultChecked={asset.isActive} className="h-4 w-4 accent-[var(--accent)]" />
                      Show on website
                    </label>
                    <MetaFields meta={meta} tags={asset.tags} />
                    <div className="flex flex-wrap gap-3 md:col-span-2">
                      <ActionButton>
                        <Save className="h-4 w-4" /> Save Asset
                      </ActionButton>
                    </div>
                  </form>
                  <form action={replaceMediaAssetFileAction} className="mt-3 grid gap-3 border-t border-white/10 pt-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                    <input type="hidden" name="id" value={asset.id} />
                    <Field label="Replace file">
                      <input name="file" type="file" accept="image/*,video/mp4,video/webm,video/quicktime" required className="block w-full rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-sm text-white file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-black" />
                    </Field>
                    <ActionButton>
                      <Upload className="h-4 w-4" /> Replace
                    </ActionButton>
                  </form>
                  <form action={removeMediaAssetAction} className="mt-3 border-t border-white/10 pt-3">
                    <input type="hidden" name="id" value={asset.id} />
                    <ActionButton danger>
                      <Trash2 className="h-4 w-4" /> Delete Asset
                    </ActionButton>
                  </form>
                </div>
              </div>
            </article>
          );
        })}

        {assets.length === 0 ? (
          <div className="rounded-[22px] border border-dashed border-white/12 p-8 text-center text-white/52">
            No media assets in database yet. Upload or add existing paths above.
          </div>
        ) : null}
      </section>
    </div>
  );
}




