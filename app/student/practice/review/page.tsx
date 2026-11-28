import { requireUser } from "@/lib/session";
import { Review } from "./Review";

export const dynamic = "force-dynamic";

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ set?: string }> }) {
  await requireUser("student");
  const sp = await searchParams;
  return <Review setId={sp.set ?? null} />;
}
