export type Vector = readonly [number, number, number];

export type Wireframe = {
  points: readonly Vector[];
  edges: readonly (readonly [number, number])[];
};

export type Orientation = readonly [Vector, Vector, Vector];

const cameraDistance = 5;

export const facingViewer: Orientation = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const unit = (a: Vector): Vector => {
  const length = Math.hypot(...a);
  return [a[0] / length, a[1] / length, a[2] / length];
};

const cross = (a: Vector, b: Vector): Vector => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

export const apply = (orientation: Orientation, point: Vector): Vector => [
  dot(orientation[0], point),
  dot(orientation[1], point),
  dot(orientation[2], point),
];

export const startingView: Orientation = [
  [0.939373, 0, 0.342898],
  [0.084834, 0.968912, -0.232405],
  [-0.332238, 0.247404, 0.91017],
];

export function turn([x, y, z]: Orientation, rightwards: number, downwards: number): Orientation {
  const sinRight = Math.sin(rightwards);
  const cosRight = Math.cos(rightwards);
  const sinDown = Math.sin(downwards);
  const cosDown = Math.cos(downwards);
  const mix = (a: Vector, first: number, b: Vector, second: number): Vector => [
    a[0] * first + b[0] * second,
    a[1] * first + b[1] * second,
    a[2] * first + b[2] * second,
  ];
  const turnedX = mix(x, cosRight, z, sinRight);
  const sidewaysZ = mix(x, -sinRight, z, cosRight);
  const turnedY = mix(y, cosDown, sidewaysZ, sinDown);
  const first = unit(turnedX);
  const second = unit(mix(turnedY, 1, first, -dot(turnedY, first)));
  return [first, second, cross(first, second)];
}

export function edgePaths({ points, edges }: Wireframe, orientation: Orientation) {
  const turned = points.map((point) => apply(orientation, point));
  const onScreen = turned.map(([x, y, z]) => {
    const scale = cameraDistance / (cameraDistance - z);
    return `${(x * scale).toFixed(3)} ${(y * scale).toFixed(3)}`;
  });
  const paths = { near: "", far: "" };
  for (const [from, to] of edges) {
    paths[turned[from][2] + turned[to][2] >= 0 ? "near" : "far"] += `M${onScreen[from]}L${onScreen[to]}`;
  }
  return paths;
}
