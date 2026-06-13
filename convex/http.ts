import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { auth } from "./auth";
import { privacyHtml, termsHtml, deletionHtml } from "./legal";

const http = httpRouter();

auth.addHttpRoutes(http);

// Public legal pages for Google Play (stable URLs on *.convex.site).
const htmlResponse = (html: string) =>
  new Response(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });

http.route({ path: "/privacy", method: "GET", handler: httpAction(async () => htmlResponse(privacyHtml)) });
http.route({ path: "/terms", method: "GET", handler: httpAction(async () => htmlResponse(termsHtml)) });
http.route({ path: "/account-deletion", method: "GET", handler: httpAction(async () => htmlResponse(deletionHtml)) });

export default http;
