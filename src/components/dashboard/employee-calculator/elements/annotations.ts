import * as THREE from "three";

export type Vec3 = { x: number; y: number; z: number };

export interface BaseAnnotation {
  id: string;
}

export interface TextAnnotation extends BaseAnnotation {
  kind: "text";
  anchor: Vec3;
  text: string;
  width: number;
  height: number;
  rotation: number;
  fontSize: number;
}

export interface ImageAnnotation extends BaseAnnotation {
  kind: "image";
  anchor: Vec3;
  src: string;
  width: number;
  height: number;
  rotation: number;
}

export interface ArrowAnnotation extends BaseAnnotation {
  kind: "arrow";
  from: Vec3;
  to: Vec3;
}

export type Annotation = TextAnnotation | ImageAnnotation | ArrowAnnotation;

export type PlacementMode = null | "text" | "arrow" | "image";

export function worldToScreen(
  world: Vec3,
  camera: THREE.Camera,
  width: number,
  height: number
) {
  const v = new THREE.Vector3(world.x, world.y, world.z).project(camera);
  return {
    x: ((v.x + 1) / 2) * width,
    y: ((1 - v.y) / 2) * height,
  };
}

const GROUND = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const raycaster = new THREE.Raycaster();

export function screenToWorld(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  camera: THREE.Camera
): Vec3 {
  const ndc = new THREE.Vector2(
    ((clientX - rect.left) / rect.width) * 2 - 1,
    -((clientY - rect.top) / rect.height) * 2 + 1
  );
  raycaster.setFromCamera(ndc, camera);
  const hit = new THREE.Vector3();
  raycaster.ray.intersectPlane(GROUND, hit);
  return { x: hit.x, y: hit.y, z: hit.z };
}

export function newId() {
  return Math.random().toString(36).slice(2, 10);
}
