import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import Home from "./app/page";

test("identifies the project and preview", () => {
  const html = renderToStaticMarkup(<Home />);
  assert.match(html, /FinSight AI/);
  assert.match(html, /Development preview/);
});
