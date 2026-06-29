import { hash } from "@node-rs/argon2";

import { galleryPhotos, galleryVideos, type GalleryItem } from "../src/content/site";
import { buildMediaTags } from "../src/lib/mediaTags";
import { MOCK_EVENTS, MOCK_TICKET_TYPES } from "../src/components/tickets/ticketData";
import { prisma } from "../src/server/db";

function normalizeUsername(value?: string | null) {
  const normalized = value?.trim().toLowerCase().replace(/^@+/, "");
  if (!normalized) return null;

  if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(normalized)) {
    throw new Error("ADMIN_USERNAME must be 3-32 chars and use letters, numbers, dot, dash, or underscore.");
  }

  return normalized;
}

async function seedAdminUser() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const username = normalizeUsername(process.env.ADMIN_USERNAME ?? email?.split("@")[0]);
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("Missing ADMIN_EMAIL / ADMIN_PASSWORD. Set them before running prisma db seed.");
  }

  const passwordHash = await hash(password, {
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  await prisma.adminUser.upsert({
    where: { email },
    update: { username, passwordHash, role: "SUPERADMIN", isActive: true },
    create: { email, username, passwordHash, role: "SUPERADMIN", isActive: true },
  });

}

async function seedEvents() {
  for (const event of MOCK_EVENTS) {
    await prisma.event.upsert({
      where: { id: event.id },
      update: {},
      create: {
        id: event.id,
        title: event.name,
        slug: event.id,
        description: event.description,
        date: new Date(event.date + "T" + event.time.split(" - ")[0] + ":00+05:30"),
        location: event.venue + ", " + event.city,
        isActive: true,
      },
    });

    for (const ticket of MOCK_TICKET_TYPES) {
      const ticketId = event.id + "_" + ticket.id;
      await prisma.ticketType.upsert({
        where: { id: ticketId },
        update: {},
        create: {
          id: ticketId,
          eventId: event.id,
          name: ticket.name,
          description: ticket.benefits.join("\n"),
          price: ticket.price * 100,
          capacity: ticket.availableQuantity,
          sold: 0,
        },
      });
    }
  }

}

async function seedMediaItem(item: GalleryItem) {
  const existing = await prisma.mediaAsset.findFirst({ where: { src: item.src } });
  if (existing) return;

  await prisma.mediaAsset.create({
    data: {
      kind: item.kind,
      src: item.src,
      alt: item.alt,
      isActive: true,
      tags: buildMediaTags(
        {
          title: item.title,
          label: item.label,
          caption: item.caption,
          poster: item.kind === "video" ? item.poster : undefined,
          fit: item.fit,
        },
        ["gallery", item.kind === "video" ? "race-reel" : "partner-poster"],
      ),
    },
  });
}

async function seedMedia() {
  for (const item of [...galleryVideos, ...galleryPhotos]) {
    await seedMediaItem(item);
  }

}

async function main() {
  await seedAdminUser();
  await seedEvents();
  await seedMedia();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
    await prisma.$disconnect();
    process.exit(1);
  });
