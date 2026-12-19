import { test } from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import {
  products,
  filterProducts,
  readBag,
  saveBag,
} from "../public/catalog.js";

test("catalog includes all six supplied styles with existing images", async () => {
  assert.equal(products.length, 6);
  assert.equal(new Set(products.map((product) => product.id)).size, 6);
  for (const product of products) {
    await access(new URL(`../public/images/${product.image}`, import.meta.url));
    const image = await readFile(
      new URL(`../public/images/${product.image}`, import.meta.url),
    );
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
  }
});
test("collection filters return the correct styles", () => {
  assert.equal(filterProducts().length, 6);
  assert.equal(filterProducts("G365").length, 2);
  assert.equal(filterProducts("Magik Lady").length, 4);
  assert.equal(filterProducts("unknown").length, 0);
});
test("bag round-trips using device storage", () => {
  let value;
  const storage = {
    getItem: () => value,
    setItem: (_key, next) => {
      value = next;
    },
  };
  assert.deepEqual(readBag(storage), []);
  assert.equal(saveBag(storage, ["g365-blue", "magik-pink"]), true);
  assert.deepEqual(readBag(storage), ["g365-blue", "magik-pink"]);
});
test("bag ignores stale products and duplicates", () => {
  assert.deepEqual(
    readBag({ getItem: () => '["g365-blue","missing","g365-blue",null,1]' }),
    ["g365-blue"],
  );
});
test("bag tolerates malformed, unavailable, or full storage", () => {
  for (const value of ["bad json", "{}", "null", "42", '"text"']) {
    assert.deepEqual(readBag({ getItem: () => value }), []);
  }
  assert.deepEqual(readBag(null), []);
  assert.equal(saveBag(null, []), false);
  assert.equal(
    saveBag(
      {
        setItem() {
          throw new Error("Quota exceeded");
        },
      },
      [],
    ),
    false,
  );
});
