import assert from "node:assert/strict";
import { test } from "node:test";
import { expertiseModels } from "../data/expertiseModels.ts";
import { apply, edgePaths, facingViewer, turn, type Vector } from "./wireframe.ts";

const front: Vector = [0, 0, 1];
const quarter = Math.PI / 2;
const close = (actual: Vector, expected: Vector) =>
  actual.forEach((value, axis) => assert.ok(Math.abs(value - expected[axis]) < 1e-9, `${actual} is not ${expected}`));

test("dragging right carries the front of the model to the right", () => {
  close(apply(turn(facingViewer, quarter, 0), front), [1, 0, 0]);
});

test("dragging down carries the front of the model downwards", () => {
  close(apply(turn(facingViewer, 0, quarter), front), [0, 1, 0]);
});

test("dragging follows the screen even after the model has already been turned", () => {
  const sideways = turn(facingViewer, quarter, 0);
  close(apply(turn(sideways, 0, quarter), [-1, 0, 0]), [0, 1, 0]);
});

test("the model keeps its shape after thousands of small turns", () => {
  let orientation = facingViewer;
  for (let step = 0; step < 5000; step += 1) orientation = turn(orientation, 0.013, -0.007);
  assert.ok(Math.abs(Math.hypot(...apply(orientation, [1, 2, 2])) - 3) < 1e-9);
});

test("every edge of every expertise model joins two points that exist and is drawn once", () => {
  for (const model of Object.values(expertiseModels)) {
    assert.ok(model.edges.flat().every((index) => index >= 0 && index < model.points.length));
    const { near, far } = edgePaths(model, facingViewer);
    assert.equal((near + far).split("M").length - 1, model.edges.length);
  }
});
