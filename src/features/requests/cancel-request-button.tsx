"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { apiRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { RequestRecord } from "@/features/requests/types";

export function CancelRequestButton({ request }: { request: RequestRecord }) {
  const queryClient = useQueryClient();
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

  if (request.status !== "pending") return null;

  return (
    <Dialog onOpenChange={setIsOpen} open={isOpen}>
      <Button onClick={() => setIsOpen(true)} type="button" variant="outline">
        Cancel request
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel this request?</DialogTitle>
          <DialogDescription>
            Request {request.id} will be marked cancelled. This action cannot be
            undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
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
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
