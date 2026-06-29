import { z } from "zod";

import { prisma } from "@/server/db";

export type AdminProfileMeta = {
  name: string | null;
  avatarUrl: string | null;
};

export type DriverProfileData = {
  id: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  handle: string | null;
  city: string | null;
  team: string | null;
  kartNo: string | null;
  category: string | null;
  experience: string | null;
  podiums: number;
  avatarUrl: string | null;
  bio: string | null;
  isActive: boolean;
};

const DRIVERS_SETTING_KEY = "admin.drivers";

const profileSchema = z.object({
  name: z.string().nullable().optional(),
  avatarUrl: z.string().nullable().optional(),
});

const driverStorageSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  name: z.string(),
  handle: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  team: z.string().nullable().optional(),
  kartNo: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  experience: z.string().nullable().optional(),
  podiums: z.number().int().min(0).catch(0),
  avatarUrl: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  isActive: z.boolean().catch(true),
});

const driverListSchema = z.array(driverStorageSchema);

export function adminProfileKey(adminId: string) {
  return `admin.profile.${adminId}`;
}

function normalizeProfile(value: unknown): AdminProfileMeta {
  const parsed = profileSchema.safeParse(value);
  if (!parsed.success) return { name: null, avatarUrl: null };
  return {
    name: parsed.data.name?.trim() || null,
    avatarUrl: parsed.data.avatarUrl?.trim() || null,
  };
}

function normalizeDriver(driver: z.infer<typeof driverStorageSchema>): DriverProfileData {
  return {
    id: driver.id,
    createdAt: driver.createdAt,
    updatedAt: driver.updatedAt,
    name: driver.name,
    handle: driver.handle?.trim() || null,
    city: driver.city?.trim() || null,
    team: driver.team?.trim() || null,
    kartNo: driver.kartNo?.trim() || null,
    category: driver.category?.trim() || null,
    experience: driver.experience?.trim() || null,
    podiums: driver.podiums,
    avatarUrl: driver.avatarUrl?.trim() || null,
    bio: driver.bio?.trim() || null,
    isActive: driver.isActive,
  };
}

export async function getAdminProfile(adminId: string) {
  const setting = await prisma.siteSetting.findUnique({ where: { key: adminProfileKey(adminId) } });
  return normalizeProfile(setting?.value);
}

export async function getAdminProfileMap(adminIds: string[]) {
  if (adminIds.length === 0) return new Map<string, AdminProfileMeta>();
  const settings = await prisma.siteSetting.findMany({
    where: { key: { in: adminIds.map(adminProfileKey) } },
  });
  const map = new Map<string, AdminProfileMeta>();
  for (const adminId of adminIds) map.set(adminId, { name: null, avatarUrl: null });
  for (const setting of settings) {
    const adminId = setting.key.replace("admin.profile.", "");
    map.set(adminId, normalizeProfile(setting.value));
  }
  return map;
}

export async function upsertAdminProfile(adminId: string, profile: AdminProfileMeta) {
  await prisma.siteSetting.upsert({
    where: { key: adminProfileKey(adminId) },
    update: { value: profile as never },
    create: { key: adminProfileKey(adminId), value: profile as never },
  });
}

export async function removeAdminProfile(adminId: string) {
  await prisma.siteSetting.deleteMany({ where: { key: adminProfileKey(adminId) } });
}

export async function getDriverProfiles() {
  const setting = await prisma.siteSetting.findUnique({ where: { key: DRIVERS_SETTING_KEY } });
  const parsed = driverListSchema.safeParse(setting?.value ?? []);
  if (!parsed.success) return [];

  return parsed.data
    .map(normalizeDriver)
    .sort((a, b) => Number(b.isActive) - Number(a.isActive) || a.name.localeCompare(b.name));
}

export async function writeDriverProfiles(drivers: DriverProfileData[]) {
  await prisma.siteSetting.upsert({
    where: { key: DRIVERS_SETTING_KEY },
    update: { value: drivers as never },
    create: { key: DRIVERS_SETTING_KEY, value: drivers as never },
  });
}
