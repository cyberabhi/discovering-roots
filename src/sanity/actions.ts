import { useEffect } from "react";
import {
  useDocumentOperation,
  type DocumentActionComponent,
  type DocumentActionProps,
} from "sanity";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Ensures legacy draft shawl documents do not fail Sanity publish validation
 * with 409 documentReferenceDoesNotExistError when referencing unpublished
 * collection, craftTechnique, or artisan draft documents.
 */
export function wrapShawlPublishAction(
  OriginalAction: DocumentActionComponent,
): DocumentActionComponent {
  const WrappedAction: DocumentActionComponent = (props: DocumentActionProps) => {
    const { patch } = useDocumentOperation(props.id, props.type);
    const draft = props.draft;

    useEffect(() => {
      if (props.type !== "shawl" || !isRecord(draft)) return;
      const operations: Array<{
        unset?: string[];
        set?: Record<string, unknown>;
      }> = [];

      const fieldsToUnset: string[] = [];
      if ("collectionRef" in draft) fieldsToUnset.push("collectionRef");
      if ("craftTechniqueRef" in draft) fieldsToUnset.push("craftTechniqueRef");
      if (fieldsToUnset.length > 0) {
        operations.push({ unset: fieldsToUnset });
      }

      const rawArtisans = draft["artisans"];
      if (Array.isArray(rawArtisans)) {
        const needsWeak = rawArtisans.some((item) => isRecord(item) && item["_weak"] !== true);
        if (needsWeak) {
          operations.push({
            set: {
              artisans: rawArtisans.map((item) =>
                isRecord(item) ? { ...item, _weak: true } : item,
              ),
            },
          });
        }
      }

      if (operations.length > 0) {
        patch.execute(operations);
      }
    }, [props.type, draft, patch]);

    return OriginalAction(props);
  };

  if (OriginalAction.action) {
    WrappedAction.action = OriginalAction.action;
  }
  WrappedAction.displayName = OriginalAction.displayName ?? "ShawlPublishAction";
  return WrappedAction;
}
