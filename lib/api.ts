import { aiErrorMessage } from "./ai";

export function ok(data: unknown, init?: ResponseInit) {
  return Response.json(data, init);
}

export function bad(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

/** Wraps a route handler: thrown Responses pass through, other errors become JSON 500s. */
export function route<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof Response) return e;
      console.error("[api]", e);
      return Response.json({ error: aiErrorMessage(e) }, { status: 500 });
    }
  };
}
