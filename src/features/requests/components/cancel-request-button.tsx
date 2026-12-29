"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { apiRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { RequestRecord } from "@/features/requests/types";
import type { UserRole } from "@/features/auth/types";

export function CancelRequestButton({
  request,
  role,
  compact = false,
}: {
  request: RequestRecord;
  role: UserRole;
  compact?: boolean;
}) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () =>
      apiRequest<RequestRecord>(`/api/requests/${request.id}/cancel`, {
        method: "POST",
      }),
    onSuccess: async (cancelledRequest) => {
      queryClient.setQueryData(
        queryKeys.requestDetail(request.id),
        cancelledRequest,
      );
      await queryClient.invalidateQueries({ queryKey: queryKeys.requestLists });
      toast.success("Request cancelled.");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not cancel the request.",
      );
    },
  });

  if (role !== "admin" || request.status !== "pending") return null;

  return (
    <ConfirmationDialog
      cancelLabel="Keep request"
      confirmLabel="Confirm cancellation"
      confirmVariant="destructive"
      description={`Request ${request.id} will be marked cancelled. This action cannot be undone.`}
      onConfirm={() => mutation.mutateAsync()}
      pending={mutation.isPending}
      pendingLabel="Cancelling…"
      title="Cancel this request?"
      trigger={
        <Button
          aria-label={`Cancel ${request.id}`}
          className={compact ? "min-h-9 px-3" : ""}
          type="button"
          variant="outline"
        >
          {compact ? "Cancel" : "Cancel request"}
        </Button>
      }
    />
  );
}
