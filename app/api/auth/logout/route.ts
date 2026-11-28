import { cookies } from "next/headers";
import { ok, route } from "@/lib/api";

export const POST = route(async () => {
  (await cookies()).delete("mentora_uid");
  return ok({ redirect: "/" });
});
