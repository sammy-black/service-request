"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { RequestRecord } from "@/features/requests/types";

export function CancelRequestButton({ request }: { request: RequestRecord }) {
  const queryClient = useQueryClient();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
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
      setIsOpen(false);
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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  if (request.status !== "pending") return null;

  return (
    <>
      <Button onClick={() => setIsOpen(true)} type="button" variant="outline">
        Cancel request
      </Button>
      <dialog
        aria-labelledby="cancel-dialog-title"
        aria-describedby="cancel-dialog-description"
        className="w-[calc(100%-2rem)] max-w-md rounded-xl border border-(--border) bg-(--surface) p-0 text-(--foreground) shadow-xl backdrop:bg-black/50"
        onClose={() => setIsOpen(false)}
        ref={dialogRef}
      >
        <div className="p-6">
          <h2 className="text-lg font-semibold" id="cancel-dialog-title">
            Cancel this request?
          </h2>
          <p
            className="mt-2 text-sm text-(--muted)"
            id="cancel-dialog-description"
          >
            Request {request.id} will be marked cancelled. This action cannot be
            undone.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Button
              disabled={mutation.isPending}
              onClick={() => setIsOpen(false)}
              type="button"
              variant="outline"
            >
              Keep request
            </Button>
            <Button
              disabled={mutation.isPending}
              onClick={() => mutation.mutate()}
              type="button"
            >
              {mutation.isPending ? "Cancelling…" : "Confirm cancellation"}
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
