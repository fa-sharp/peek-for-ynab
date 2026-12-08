import { RestrictToVerticalAxis } from "@dnd-kit/abstract/modifiers";
import { Accessibility } from "@dnd-kit/dom";
import { isSortable } from "@dnd-kit/dom/sortable";
import { DragDropProvider, type DragEndEvent } from "@dnd-kit/react";
import type { ReactNode } from "react";

type AccessibilityOptions = NonNullable<ConstructorParameters<typeof Accessibility>[1]>;

/** Drag provider for the saved categories and accounts views */
export default function SavedDragProvider({
  children,
  onDragEnd,
}: {
  children?: ReactNode;
  onDragEnd?: (event: DragEndEvent) => void;
}) {
  return (
    <DragDropProvider
      modifiers={[RestrictToVerticalAxis]}
      onDragEnd={onDragEnd}
      plugins={(defaults) => [
        ...defaults,
        Accessibility.configure({
          announcements: {
            dragstart({ operation: { source } }) {
              if (!source || !isSortable(source)) return;
              return `Started dragging ${source.data.label} from position ${source.initialIndex + 1}`;
            },
            dragover({ operation: { source } }) {
              if (!source || !isSortable(source)) return;
              return `${source.data.label} is in position ${source.index + 1}`;
            },
            dragend({ operation: { source }, canceled }) {
              if (!source || !isSortable(source)) return;
              if (canceled) return `Dragging canceled`;
              return `Moved ${source.data.label} from position ${source.initialIndex + 1} to ${source.index + 1}`;
            },
          },
        } satisfies AccessibilityOptions),
      ]}>
      {children}
    </DragDropProvider>
  );
}
