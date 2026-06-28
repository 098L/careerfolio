import assert from "node:assert/strict";
import test from "node:test";

import { templatePreviewAssets } from "./template-preview-assets.ts";

test("project-minimal preview uses the captured project card image", () => {
  assert.equal(templatePreviewAssets["project-minimal"].src, "/template-previews/project-minimal.png");
  assert.match(templatePreviewAssets["project-minimal"].alt, /极简/);
});
