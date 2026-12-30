const { test, before, after, afterEach, mock } = require("node:test");
const assert = require("node:assert");
const express = require("express");
const Courses = require("../models/course");
const courseRouter = require("../routes/courseRouter");

// the database calls are faked, so no mongodb is needed
let server, url;

before(async () => {
  const app = express();
  app.use(express.json());
  app.use("/courses", courseRouter);
  await new Promise((resolve) => (server = app.listen(0, resolve)));
  url = `http://localhost:${server.address().port}/courses`;
});

after(() => server.close());
afterEach(() => mock.restoreAll());

const send = (path, method, body) =>
  fetch(url + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body)
  });

test("GET / returns all courses", async () => {
  mock.method(Courses, "find", async () => [{ title: "Web" }]);
  const res = await send("/", "GET");
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), [{ title: "Web" }]);
});

test("POST / creates a course", async () => {
  const create = mock.method(Courses, "create", async (body) => body);
  const res = await send("/", "POST", { title: "Web" });
  assert.strictEqual(res.status, 201);
  assert.deepStrictEqual(create.mock.calls[0].arguments[0], { title: "Web" });
});

test("GET /:title returns 404 for an unknown course", async () => {
  mock.method(Courses, "findOne", async () => null);
  assert.strictEqual((await send("/nope", "GET")).status, 404);
});

test("PUT /:title updates the right course", async () => {
  const update = mock.method(Courses, "updateOne", async () => ({ matchedCount: 1 }));
  const res = await send("/Web", "PUT", { price: 5 });
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(update.mock.calls[0].arguments, [{ title: "Web" }, { $set: { price: 5 } }]);
});

test("DELETE /:title deletes, or returns 404", async () => {
  const del = mock.method(Courses, "deleteOne", async () => ({ deletedCount: 1 }));
  assert.strictEqual((await send("/Web", "DELETE")).status, 200);
  assert.deepStrictEqual(del.mock.calls[0].arguments[0], { title: "Web" });
  del.mock.mockImplementation(async () => ({ deletedCount: 0 }));
  assert.strictEqual((await send("/nope", "DELETE")).status, 404);
});
