import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom" });
try {
  const { default: BlogBody } = await server.ssrLoadModule("/src/components/blog/BlogBody.jsx");
  const document = { type: "doc", content: [
    { type: "paragraph", content: [
      { type: "text", text: "<script>alert(1)</script>", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] },
      { type: "text", text: "safe link", marks: [{ type: "link", attrs: { href: "https://example.org" } }] },
    ] },
    { type: "script", content: [{ type: "text", text: "must not render" }] },
  ] };
  const html = renderToStaticMarkup(React.createElement(BlogBody, { document }));
  assert.ok(html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
  assert.ok(!html.includes("<script>"));
  assert.ok(!html.includes("javascript:"));
  assert.ok(!html.includes("must not render"));
  assert.ok(html.includes('href="https://example.org"'));
} finally {
  await server.close();
}
