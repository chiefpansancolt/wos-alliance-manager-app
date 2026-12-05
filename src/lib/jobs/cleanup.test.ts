import { beforeEach, describe, expect, it, vi } from "vitest";

const calls = vi.hoisted(() => ({ session: vi.fn(), invite: vi.fn(), reset: vi.fn() }));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    userSession: { deleteMany: calls.session },
    invite: { deleteMany: calls.invite },
    passwordResetToken: { deleteMany: calls.reset },
  },
}));

import { INVITE_RETENTION_DAYS, SESSION_RETENTION_DAYS, removeStaleRecords } from "./cleanup";

const now = new Date("2026-12-05T12:00:00Z");
const daysBefore = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

beforeEach(() => {
  calls.session.mockReset().mockResolvedValue({ count: 3 });
  calls.invite.mockReset().mockResolvedValue({ count: 2 });
  calls.reset.mockReset().mockResolvedValue({ count: 1 });
});

describe("removeStaleRecords", () => {
  it("deletes sessions idle longer than the retention", async () => {
    await removeStaleRecords(now);
    expect(calls.session).toHaveBeenCalledWith({
      where: { lastActiveAt: { lt: daysBefore(SESSION_RETENTION_DAYS) } },
    });
  });

  it("deletes invites that expired longer ago than the retention", async () => {
    await removeStaleRecords(now);
    expect(calls.invite).toHaveBeenCalledWith({
      where: { expiresAt: { lt: daysBefore(INVITE_RETENTION_DAYS) } },
    });
  });

  it("deletes reset links as soon as they expire", async () => {
    await removeStaleRecords(now);
    expect(calls.reset).toHaveBeenCalledWith({ where: { expiresAt: { lt: now } } });
  });

  it("reports how many of each it removed", async () => {
    expect(await removeStaleRecords(now)).toEqual({ sessions: 3, invites: 2, resetLinks: 1 });
  });
});
