import assert from "node:assert/strict";
import { test } from "node:test";
import { expertiseModels } from "../data/expertiseModels.ts";
import { apply, edgePaths, facingViewer, startingView, turn, type Vector, type Wireframe } from "./wireframe.ts";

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

test("a turn in both directions goes sideways first and then downwards", () => {
  const together = turn(facingViewer, 0.7, 0.4);
  const apart = turn(turn(facingViewer, 0.7, 0), 0, 0.4);
  together.forEach((row, index) => close(row, apart[index]));
});

test("edges facing the viewer are drawn as near and swap to far when the model is turned around", () => {
  const edgeInFront: Wireframe = { points: [[-1, 0, 1], [1, 0, 1]], edges: [[0, 1]] };
  assert.equal(edgePaths(edgeInFront, facingViewer).far, "");
  assert.equal(edgePaths(edgeInFront, turn(facingViewer, Math.PI, 0)).near, "");
});

test("the baked starting view is the viewer's view turned slightly right and up", () => {
  const turned = turn(facingViewer, 0.35, -0.25);
  startingView.forEach((row, index) => row.forEach((value, axis) => assert.ok(Math.abs(value - turned[index][axis]) < 1e-5)));
});

test("every edge of every expertise model joins two points that exist and is drawn once", () => {
  for (const model of Object.values(expertiseModels)) {
    assert.ok(model.edges.flat().every((index) => index >= 0 && index < model.points.length));
    const { near, far } = edgePaths(model, facingViewer);
    assert.equal((near + far).split("M").length - 1, model.edges.length);
  }
});
