"use client";

import { format } from "date-fns";
import { Eye, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { RequestRecord } from "@/features/requests/types";
import { StatusBadge } from "@/features/requests/components/status-badge";

function QuickViewValue({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-md border border-(--border) p-3">
      <dt className="text-xs text-(--muted)">{label}</dt>
      <dd className="mt-1.5 text-sm font-medium">{children}</dd>
    </div>
  );
}

export function RequestQuickView({
  request,
  providerName,
}: {
  request: RequestRecord;
  providerName?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <Button
        aria-label={`View ${request.id}`}
        className="min-h-9 gap-2 px-3"
        onClick={() => setOpen(true)}
        type="button"
        variant="outline"
      >
        <Eye aria-hidden="true" className="size-4" />
        View
      </Button>
      <DialogContent>
        <DialogHeader className="pr-9">
          <DialogTitle>{request.id}</DialogTitle>
          <DialogDescription>
            Quick view of {request.customerName}&apos;s service request.
          </DialogDescription>
        </DialogHeader>
        <Button
          aria-label="Close request details"
          className="absolute top-3 right-3 size-9 min-h-9 px-0"
          onClick={() => setOpen(false)}
          type="button"
          variant="outline"
        >
          <X aria-hidden="true" className="size-4" />
        </Button>
        <dl className="grid gap-2 sm:grid-cols-2">
          <QuickViewValue label="Status">
            <StatusBadge status={request.status} />
          </QuickViewValue>
          <QuickViewValue label="Customer">
            {request.customerName}
          </QuickViewValue>
          <QuickViewValue label="Provider">
            {providerName ?? request.providerId ?? "Unassigned"}
          </QuickViewValue>
          <QuickViewValue label="Created">
            {format(new Date(request.createdAt), "MMM d, yyyy 'at' h:mm a")}
          </QuickViewValue>
          <QuickViewValue label="Updated">
            {format(new Date(request.updatedAt), "MMM d, yyyy 'at' h:mm a")}
          </QuickViewValue>
          <QuickViewValue label="Pickup">
            {request.pickup.lat.toFixed(5)}, {request.pickup.lng.toFixed(5)}
          </QuickViewValue>
          <QuickViewValue label="Destination">
            {request.destination.lat.toFixed(5)},{" "}
            {request.destination.lng.toFixed(5)}
          </QuickViewValue>
        </dl>
        <DialogFooter>
          <Button
            onClick={() => setOpen(false)}
            type="button"
            variant="outline"
          >
            Close
          </Button>
          <Link
            className="inline-flex min-h-10 items-center justify-center rounded-md bg-(--accent) px-4 text-sm font-medium text-white outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-(--accent)"
            href={`/requests/${request.id}`}
            onClick={() => setOpen(false)}
          >
            Open full details
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
