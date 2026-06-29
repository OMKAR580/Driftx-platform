import type { GalleryItem } from "@/content/site";

export type MediaFit = "cover" | "contain";

export type MediaAssetMeta = {
  title?: string;
  label?: string;
  caption?: string;
  poster?: string;
  fit?: MediaFit;
};

const META_PREFIX = "dx:";

function encodeMetaValue(value: string) {
  return encodeURIComponent(value.trim());
}

function decodeMetaValue(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function getMediaMeta(tags: string[] = []): MediaAssetMeta {
  return tags.reduce<MediaAssetMeta>((meta, tag) => {
    if (!tag.startsWith(META_PREFIX)) return meta;

    const [, key, ...valueParts] = tag.split(":");
    const value = decodeMetaValue(valueParts.join(":"));
    if (!value) return meta;

    if (key === "title") meta.title = value;
    if (key === "label") meta.label = value;
    if (key === "caption") meta.caption = value;
    if (key === "poster") meta.poster = value;
    if (key === "fit" && (value === "cover" || value === "contain")) meta.fit = value;

    return meta;
  }, {});
}

export function getPublicMediaTags(tags: string[] = []) {
  return tags.filter((tag) => tag && !tag.startsWith(META_PREFIX));
}

export function buildMediaTags(meta: MediaAssetMeta, tags: string[] = []) {
  const nextTags = new Set<string>();

  for (const tag of tags) {
    const cleanTag = tag.trim();
    if (cleanTag && !cleanTag.startsWith(META_PREFIX)) nextTags.add(cleanTag);
  }

  const metaEntries = Object.entries(meta).filter(([, value]) => Boolean(value?.trim()));
  for (const [key, value] of metaEntries) {
    nextTags.add(`${META_PREFIX}${key}:${encodeMetaValue(value as string)}`);
  }

  return Array.from(nextTags);
}

export function mediaAssetToGalleryItem(asset: {
  kind: string;
  src: string;
  alt: string | null;
  tags: string[];
}): GalleryItem | null {
  const meta = getMediaMeta(asset.tags);

  if (asset.kind === "video") {
    return {
      kind: "video",
      src: asset.src,
      poster: meta.poster,
      alt: asset.alt ?? meta.title ?? "DriftX gallery video",
      title: meta.title,
      label: meta.label,
      caption: meta.caption,
      fit: meta.fit,
    };
  }

  if (asset.kind === "image") {
    return {
      kind: "image",
      src: asset.src,
      alt: asset.alt ?? meta.title ?? "DriftX gallery image",
      title: meta.title,
      label: meta.label,
      caption: meta.caption,
      fit: meta.fit,
    };
  }

  return null;
}

