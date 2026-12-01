import Link from "next/link";
import { AdminEmpty } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";

export default function AdminNotFound() {
  return <div className="flex flex-col items-center gap-4">
    <AdminEmpty icon="file" title="Order not found" description="The order may be unavailable. Open the review queue to find another order." />
    <Button asChild variant="outline"><Link href="/admin">Back to review queue</Link></Button>
  </div>;
}
