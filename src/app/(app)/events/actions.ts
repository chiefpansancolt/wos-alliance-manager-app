"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import type { FormState } from "@/app/_shared/forms/formState";
import { requireUser } from "@/lib/auth/guards";
import { chiefsInScope } from "@/lib/events/queries";
import {
  createEventNameSchema,
  createEventScopeSchema,
  parseSlotRows,
  participationSchema,
} from "@/lib/events/schemas";
import { prisma } from "@/lib/prisma";

const uuid = z.uuid();

function slotRowsFrom(formData: FormData) {
  const ids = formData.getAll("slotId").map(String);
  const times = formData.getAll("slotTime").map(String);
  const votes = formData.getAll("slotVotes").map(String);
  return times.map((time, index) => ({ id: ids[index] ?? "", time, votes: votes[index] ?? "" }));
}

async function validateEvent(formData: FormData) {
  const [t, v] = await Promise.all([
    getTranslations("events.errors"),
    getTranslations("validation"),
  ]);
  const name = createEventNameSchema(v).safeParse(formData.get("name") ?? "");
  const scope = createEventScopeSchema(v).safeParse(formData.get("scope") ?? "");
  const slots = parseSlotRows(slotRowsFrom(formData), v);

  const fieldErrors: Record<string, string> = {};
  if (!name.success) fieldErrors.name = name.error.issues[0].message;
  if (!scope.success) fieldErrors.scope = scope.error.issues[0].message;
  if (slots.error) fieldErrors.slots = slots.error;
  if (!name.success || !scope.success || !slots.slots) {
    const values = {
      name: String(formData.get("name") ?? ""),
      scope: String(formData.get("scope") ?? ""),
    };
    return { failure: { fieldErrors, values } satisfies FormState };
  }

  const hasFarmAlliance = (await prisma.alliance.count({ where: { kind: "farm" } })) > 0;
  if (scope.data !== "main" && !hasFarmAlliance) {
    return {
      failure: { fieldErrors: { scope: t("noFarmAlliance") } } satisfies FormState,
    };
  }
  return { data: { name: name.data, scope: scope.data, slots: slots.slots } };
}

export async function createEvent(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const result = await validateEvent(formData);
  if (result.failure) return result.failure;

  const { name, scope, slots } = result.data;
  const event = await prisma.event.create({
    data: {
      name,
      scope,
      slots: {
        create: slots.map((slot, position) => ({
          minutes: slot.minutes,
          votes: slot.votes,
          position,
        })),
      },
    },
  });
  redirect(`/events/${event.id}`);
}

export async function updateEvent(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const t = await getTranslations("events.errors");
  const id = uuid.safeParse(formData.get("id"));
  const existing = id.success
    ? await prisma.event.findUnique({ where: { id: id.data }, include: { slots: true } })
    : null;
  if (!existing) return { error: t("gone") };

  const result = await validateEvent(formData);
  if (result.failure) return result.failure;
  const { name, scope, slots } = result.data;

  const existingIds = new Set(existing.slots.map((slot) => slot.id));
  if (slots.some((slot) => slot.id && !existingIds.has(slot.id))) {
    return { error: t("slotsChanged") };
  }
  const keptIds = slots.flatMap((slot) => (slot.id ? [slot.id] : []));

  await prisma.$transaction(async (tx) => {
    await tx.eventSlot.deleteMany({ where: { eventId: existing.id, id: { notIn: keptIds } } });
    // Park kept slots on negative minutes first, so two slots can swap times without a clash.
    for (const [index, slotId] of keptIds.entries()) {
      await tx.eventSlot.update({ where: { id: slotId }, data: { minutes: -1 - index } });
    }
    for (const [position, slot] of slots.entries()) {
      if (slot.id) {
        await tx.eventSlot.update({
          where: { id: slot.id },
          data: { minutes: slot.minutes, votes: slot.votes, position },
        });
      } else {
        await tx.eventSlot.create({
          data: { eventId: existing.id, minutes: slot.minutes, votes: slot.votes, position },
        });
      }
    }
    await tx.event.update({ where: { id: existing.id }, data: { name, scope } });
    if (scope !== "both") {
      await tx.eventAssignment.deleteMany({
        where: { eventId: existing.id, chief: { alliance: { not: scope } } },
      });
    }
  });

  revalidatePath(`/events/${existing.id}`);
  return {};
}

export async function deleteEvent(formData: FormData): Promise<void> {
  await requireUser();
  const id = uuid.safeParse(formData.get("id"));
  if (id.success) await prisma.event.deleteMany({ where: { id: id.data } });
  redirect("/events");
}

export async function saveAssignments(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const t = await getTranslations("events.errors");
  const id = uuid.safeParse(formData.get("eventId"));
  const event = id.success
    ? await prisma.event.findUnique({ where: { id: id.data }, include: { slots: true } })
    : null;
  if (!event) return { error: t("gone") };

  const chiefs = await prisma.chief.findMany({
    where: chiefsInScope(event.scope),
    select: { id: true },
  });
  const slotIds = new Set(event.slots.map((slot) => slot.id));

  const rows = [];
  for (const chief of chiefs) {
    const slotValue = String(formData.get(`slot:${chief.id}`) ?? "");
    const partValue = String(formData.get(`part:${chief.id}`) ?? "");
    const participation = partValue === "" ? null : participationSchema.safeParse(partValue);
    if (
      (slotValue !== "" && !slotIds.has(slotValue)) ||
      (participation && !participation.success)
    ) {
      return { error: t("somethingChanged") };
    }
    if (slotValue !== "" || participation) {
      rows.push({
        eventId: event.id,
        chiefId: chief.id,
        slotId: slotValue === "" ? null : slotValue,
        participation: participation?.success ? participation.data : null,
      });
    }
  }

  await prisma.$transaction([
    prisma.eventAssignment.deleteMany({ where: { eventId: event.id } }),
    prisma.eventAssignment.createMany({ data: rows }),
  ]);
  revalidatePath(`/events/${event.id}`);
  redirect(`/events/${event.id}`);
}
