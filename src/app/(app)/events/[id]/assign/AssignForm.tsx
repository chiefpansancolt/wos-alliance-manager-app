"use client";

import { useActionState, useMemo, useState } from "react";
import clsx from "clsx";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Choice, ChoiceGroup } from "@/app/_shared/ui/Choice";
import { Panel } from "@/app/_shared/ui/Panel";
import {
  PARTICIPATION_LABELS,
  PARTICIPATION_LEVELS,
  type ParticipationValue,
} from "@/lib/events/labels";
import { AllianceChip } from "../../../chiefs/chips";
import { saveAssignments } from "../../actions";

interface AssignChief {
  id: string;
  name: string;
  alliance: "main" | "farm";
  slotId: string | null;
  participation: ParticipationValue | null;
}

interface AssignFormProps {
  eventId: string;
  slots: { id: string; label: string }[];
  chiefs: AssignChief[];
  showAllianceFilters: boolean;
}

type Filter = "all" | "unassigned" | "main" | "farm";
interface Choices {
  slot: string;
  part: string;
}

function ParticipationButtons({
  name,
  value,
  onChange,
}: {
  name: string;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <div
      role="group"
      aria-label={`How often ${name} takes part`}
      className="flex flex-wrap gap-1.5"
    >
      {PARTICIPATION_LEVELS.map((level) => {
        const selected = value === level;
        return (
          <button
            key={level}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(selected ? "" : level)}
            className={clsx(
              "min-h-11 cursor-pointer rounded-md border px-3 text-[13px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
              selected
                ? "border-primary bg-primary font-semibold text-on-primary"
                : "border-line bg-surface hover:bg-subtle",
            )}
          >
            {PARTICIPATION_LABELS[level]}
          </button>
        );
      })}
    </div>
  );
}

export function AssignForm({ eventId, slots, chiefs, showAllianceFilters }: AssignFormProps) {
  const [state, formAction] = useActionState(saveAssignments, initialFormState);
  const [filter, setFilter] = useState<Filter>("all");
  const [choices, setChoices] = useState<Record<string, Choices>>(() =>
    Object.fromEntries(
      chiefs.map((chief) => [
        chief.id,
        { slot: chief.slotId ?? "", part: chief.participation ?? "" },
      ]),
    ),
  );
  // The unassigned filter uses what was saved, so a row does not vanish the moment you assign it.
  const unassignedAtLoad = useMemo(
    () => new Set(chiefs.filter((chief) => !chief.slotId).map((chief) => chief.id)),
    [chiefs],
  );

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: "All chiefs" },
    { value: "unassigned", label: "Unassigned only" },
    ...(showAllianceFilters
      ? ([
          { value: "main", label: "Main alliance" },
          { value: "farm", label: "Farm alliance" },
        ] as const)
      : []),
  ];

  const visible = chiefs.filter((chief) => {
    if (filter === "unassigned") return unassignedAtLoad.has(chief.id);
    if (filter === "main" || filter === "farm") return chief.alliance === filter;
    return true;
  });

  const choose = (id: string, change: Partial<Choices>) =>
    setChoices((current) => ({ ...current, [id]: { ...current[id], ...change } }));

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="eventId" value={eventId} />
      {chiefs.map((chief) => (
        <span key={chief.id} hidden>
          <input type="hidden" name={`slot:${chief.id}`} value={choices[chief.id].slot} />
          <input type="hidden" name={`part:${chief.id}`} value={choices[chief.id].part} />
        </span>
      ))}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Show" className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[13px] text-muted">Show:</span>
          {filters.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={filter === option.value}
              onClick={() => setFilter(option.value)}
              className={clsx(
                "min-h-11 cursor-pointer rounded-md border px-3.5 text-[13px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                filter === option.value
                  ? "border-fg bg-fg font-medium text-surface"
                  : "border-line bg-surface hover:bg-subtle",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <SubmitButton>Save all</SubmitButton>
      </div>
      {state.error && <Alert severity="error">{state.error}</Alert>}

      {visible.length === 0 ? (
        <Panel className="p-8 text-center text-muted">No chiefs match this view.</Panel>
      ) : (
        <>
          <Panel className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead>
                <tr className="bg-subtle">
                  <th
                    scope="col"
                    className="border-b-2 border-line px-3 py-2.5 text-left text-xs font-semibold text-muted"
                  >
                    Chief
                  </th>
                  <th
                    scope="col"
                    className="border-b-2 border-line px-3 py-2.5 text-left text-xs font-semibold text-muted"
                  >
                    Alliance
                  </th>
                  {slots.map((slot) => (
                    <th
                      key={slot.id}
                      scope="col"
                      className="border-b-2 border-line px-3 py-2.5 text-center text-xs font-semibold text-muted"
                    >
                      {slot.label}
                    </th>
                  ))}
                  <th
                    scope="col"
                    className="border-b-2 border-line px-3 py-2.5 text-center text-xs font-semibold text-muted"
                  >
                    Unassigned
                  </th>
                  <th
                    scope="col"
                    className="border-b-2 border-line px-3 py-2.5 text-left text-xs font-semibold text-muted"
                  >
                    How often they take part
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((chief) => (
                  <tr key={chief.id} className="[&:last-child>td]:border-b-0">
                    <th
                      scope="row"
                      className="border-b border-line px-3 py-2 text-left font-semibold"
                    >
                      {chief.name}
                    </th>
                    <td className="border-b border-line px-3 py-2">
                      <AllianceChip kind={chief.alliance} />
                    </td>
                    {[...slots, { id: "", label: "Unassigned" }].map((slot) => (
                      <td
                        key={slot.id || "none"}
                        className="border-b border-line px-3 py-2 text-center"
                      >
                        <label className="flex min-h-11 cursor-pointer items-center justify-center">
                          <input
                            type="radio"
                            name={`wide-slot-${chief.id}`}
                            aria-label={`${chief.name}: ${slot.label}`}
                            checked={choices[chief.id].slot === slot.id}
                            onChange={() => choose(chief.id, { slot: slot.id })}
                            className="size-[18px] accent-primary"
                          />
                        </label>
                      </td>
                    ))}
                    <td className="border-b border-line px-3 py-2">
                      <ParticipationButtons
                        name={chief.name}
                        value={choices[chief.id].part}
                        onChange={(part) => choose(chief.id, { part })}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>

          <div className="flex flex-col gap-3 md:hidden">
            {visible.map((chief) => (
              <Panel key={chief.id} className="flex flex-col gap-3 p-4">
                <div className="flex items-center gap-2">
                  <AllianceChip kind={chief.alliance} />
                  <span className="font-semibold">{chief.name}</span>
                </div>
                <ChoiceGroup legend="Time slot" row>
                  {[...slots, { id: "", label: "Unassigned" }].map((slot) => (
                    <Choice
                      key={slot.id || "none"}
                      type="radio"
                      name={`narrow-slot-${chief.id}`}
                      label={slot.label}
                      checked={choices[chief.id].slot === slot.id}
                      onChange={() => choose(chief.id, { slot: slot.id })}
                    />
                  ))}
                </ChoiceGroup>
                <div>
                  <p className="mb-1.5 text-[13px] font-semibold">How often they take part</p>
                  <ParticipationButtons
                    name={chief.name}
                    value={choices[chief.id].part}
                    onChange={(part) => choose(chief.id, { part })}
                  />
                </div>
              </Panel>
            ))}
          </div>
        </>
      )}
    </form>
  );
}
