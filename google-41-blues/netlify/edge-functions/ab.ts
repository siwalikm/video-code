import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/edge-functions";

const TEST = "hero-headline"; // a new name starts a new test

export default async (request: Request, context: Context) => {
  // 1. Every visitor gets an ID in a cookie
  const id = context.cookies.get("vid") || crypto.randomUUID();
  context.cookies.set({
    name: "vid", value: id, path: "/", maxAge: 400 * 86400,
    httpOnly: true, secure: true, sameSite: "Lax",
  });
  // 2. Hash it: same visitor, same hash, same version, every time
  const input = new TextEncoder().encode(`${TEST}:${id}`);
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", input));
  const version = hash[0] % 2 === 0 ? "A" : "B";
  // 3. Log two things, once per visitor: who saw which version, who clicked
  const event = new URL(request.url).pathname === "/click" ? "clicked" : "saw";
  const log = getStore(TEST).set(`${event}/${version}/${id}`, "");
  context.waitUntil(log.catch(console.error));
  if (event === "clicked") return new Response(null, { status: 204 });
  // 4. Version B is a second copy of the page, in the folder /b/
  if (version === "B") return new URL("/b/", request.url);
};

export const config: Config = { path: ["/", "/click"], onError: "bypass" };

// On the button: onclick="navigator.sendBeacon('/click')"
