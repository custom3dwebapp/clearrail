import * as THREE from "three";
import { TextSprite } from "./TextSprite";
import glassCalculator from "@/utils/glassCalculator";
//import { Vector2 } from "three";

const PANEL_HEIGHT: number = 42 / 12; //ft //42in or 36 in
const SPIGOT_LENGTH: number = 1; //ft
const SNAP_DISTANCE_IN: number = 1 / 8; //in
const SNAP_ANGLE_RADIAN: number = Math.PI / 8;
const SNAP_ANGLE_DEGREE: number = 22.5;
//if the deck if less than 6' off the ground then customers can use 36" panels"

//a startpoint is found as = (spigotdistance / 2) - 10
//side length is found as = 11 - (spigotdistance / 2)

const SPIGOT_DISTANCES: any = {
  outside: {
    0: 22,
    22.5: 26,
    45: 26,
    67.5: 26,
    90: 26,
    112.5: 24.75,
    135: 23.5,
    157.5: 22.25,
    180: 22,
  },
  inside: {
    0: 22,
    22.5: 17.25,
    45: 17.25,
    67.5: 17.25,
    90: 17.25,
    112.5: 18.75,
    135: 19.25,
    157.5: 20.125,
    180: 22,
  },
  none: {
    0: 22,
  },
};

const SPIGOT_DISTANCES_ON_EDGE_VALUES: any = {
  0: 10.5*2,
  22.5: 10.75*2,
  45: 10.625*2,
  67.5: 10.625*2,
  90: 11*2,
  112.5: 10.625*2,
  135: 10.625*2,
  157.5: 10.75*2,
  180: 10.5*2,
};

const SPIGOT_DISTANCES_ON_EDGE: any = {
  outside: SPIGOT_DISTANCES_ON_EDGE_VALUES,
  inside: SPIGOT_DISTANCES_ON_EDGE_VALUES,
  none: SPIGOT_DISTANCES_ON_EDGE_VALUES,
};

const findSpigotDistance = (distanceFromGlassPanel: number): any => {
  if (distanceFromGlassPanel === 0) {
    return SPIGOT_DISTANCES_ON_EDGE;
  }
  return SPIGOT_DISTANCES;
};

const Colors: any = {
  angleEdge: new THREE.Color(0x06b6d4),
  angleArc: new THREE.Color(0x06b6d4),
  arrow: new THREE.Color(0x0000ff),
  color: new THREE.Color(0xff0000),
  sphere: new THREE.Color(0xff0000),
  dimensionLine: new THREE.Color(0x0000ff),
  edge: new THREE.Color(0xff0000),
  edgeFinal: new THREE.Color(0x000000),
  spigot: new THREE.Color(0x000000),
  panelOdd: new THREE.Color(0xaddef0),
  panelEven: new THREE.Color(0xaddefe),
  edgeNumberLabel: {
    background: { r: 128, g: 0, b: 0, a: 1.0 },
    border: { r: 0, g: 0, b: 0, a: 0.001 },
    text: { r: 255, g: 255, b: 255, a: 1.0 },
  },
  edgeNumberLabelFinal: {
    background: { r: 0, g: 0, b: 0, a: 0.0 },
    border: { r: 6, g: 182, b: 212, a: 1 },
    text: { r: 50, g: 50, b: 50, a: 1 },
  },
  edgeLengthLabel: {
    background: { r: 0, g: 0, b: 0, a: 1.0 },
    border: { r: 0, g: 0, b: 0, a: 1.0 },
    text: { r: 255, g: 255, b: 255, a: 1.0 },
  },
  edgeLengthLabelFinal: {
    border: { r: 255, g: 255, b: 255, a: 0 },
    background: { r: 255, g: 255, b: 255, a: 0.5 },
    text: { r: 0, g: 0, b: 0, a: 1.0 },
  },
  panelLengthLabel: {
    border: { r: 255, g: 255, b: 255, a: 0.01 },
    background: { r: 255, g: 255, b: 255, a: 0.02 },
    text: { r: 255, g: 255, b: 255, a: 1.0 },
  },
  spigotLabel: {
    border: { r: 255, g: 255, b: 255, a: 0 },
    background: { r: 255, g: 255, b: 255, a: 0.02 },
    text: { r: 255, g: 0, b: 0, a: 1.0 },
  },
  angleLabelFinal: {
    border: { r: 255, g: 255, b: 255, a: 0.01 },
    background: { r: 255, g: 255, b: 255, a: 0.02 },
    text: { r: 255, g: 248, b: 220, a: 1.0 },
  },
  angleLabel: {
    border: { r: 0, g: 0, b: 0, a: 0.1 },
    background: { r: 0, g: 0, b: 0, a: 0.1 },
    text: { r: 255, g: 255, b: 255, a: 1.0 },
  },
};

const Properties: any = {
  edgeFinal: {
    ...Colors.edgeFinal,
    lineWidth: 10,
  },
  edge: {
    ...Colors.edge,
    lineWidth: 2,
  },
  angleEdge: {
    ...Colors.angleEdge,
    lineWidth: 2,
  },
  angleLabel: {
    ...Colors.angleLabel,
    scale: 8,
    fontsize: 16,
  },
  angleLabelFinal: {
    ...Colors.angleLabel,
    scale: 10,
    fontsize: 12,
  },
  spigotLabel: {
    ...Colors.spigotLabel,
    scale: 3.5,
    fontsize: 28,
  },
  panelLengthLabel: {
    ...Colors.panelLengthLabel,
    scale: 4,
    fontsize: 24,
  },
  edgeNumberLabelFinal: {
    ...Colors.edgeNumberLabelFinal,
    scale: 3,
    fontsize: 48,
    borderThickness: 3,
  },
  edgeNumberLabel: {
    ...Colors.edgeNumberLabel,
    scale: 8,
    fontsize: 16,
  },
  edgeLengthLabel: {
    ...Colors.edgeLengthLabel,
    scale: 8,
    fontsize: 16,
  },
  edgeLengthLabelFinal: {
    ...Colors.edgeLengthLabelFinal,
    scale: 4,
    fontsize: 30,
    borderThickness: 1,
  },
};

const Materials: any = {
  angleArc: new THREE.LineBasicMaterial({
    color: Colors.angleArc,
    linewidth: 2,
  }),

  dimensionLine: new THREE.LineDashedMaterial({
    color: Colors.dimensionLine,
    linewidth: 10,
    dashSize: 0.3,
    gapSize: 0.1,
  }),

  panelOdd: new THREE.MeshBasicMaterial({
    color: Colors.panelOdd,
    transparent: true,
    opacity: 0.8,
  }),

  panelEven: new THREE.MeshBasicMaterial({
    color: Colors.panelEven,
    transparent: true,
    opacity: 0.8,
  }),
  spigot: new THREE.MeshBasicMaterial({
    color: Colors.spigot,
    transparent: true,
    opacity: 0.6,
  }),
};

export class Measure extends THREE.Object3D {
  spheres!: any[];
  edges!: any[];
  skipEdges!: number[];
  sidesLength!: number[];
  sidesLengthforQuote!: any[];
  northAngles!: number[];
  sidesLengthSupport!: number[];
  northAnglesSupport!: number[];
  angleEdges!: any[];
  angleArcs!: any[];
  edgeLabels!: any[];
  edgeNumberLabels!: any[];
  points!: any[];
  angleLabels!: any[];
  scene!: any;
  drawing!: THREE.Object3D;
  unit!: string;

  constructior() {}

  init(scene: any, unit: string = "ft"): void {
    this.name = "measure";

    this.spheres = [];
    this.edges = [];
    this.skipEdges = [];
    this.sidesLength = [];
    this.sidesLengthforQuote = [];
    this.northAngles = [];
    this.sidesLengthSupport = [];
    this.northAnglesSupport = [];

    this.angleEdges = [];
    this.angleArcs = [];

    this.edgeLabels = [];
    this.edgeNumberLabels = [];
    this.points = [];
    this.angleLabels = [];
    this.scene = scene;

    this.drawing = new THREE.Object3D();
    this.drawing.visible = false;
    this.add(this.drawing);
    this.unit = unit;

    this.scene.add(this);
  }

  updateUnit(isUnitFt: boolean): void {
    this.unit = isUnitFt ? "ft" : "in";
    this.update();
  }

  addMarker(point: any, skipEdge: boolean = false): void {
    if ((window as any).event.shiftKey || skipEdge) {
      this.skipEdges.push(this.points.length - 2);
    }

    this.addPoint(point);
    this.addNew(this.createSphere, "sphere", this.spheres);
    this.addNew(this.createEdge.bind(this), "edge", this.edges);
    this.addNew(this.createEdge.bind(this), "angleEdge", this.angleEdges);
    this.addNew(this.createArc, "angleArc", this.angleArcs);
    this.addNew(this.createLabel, "edgeLengthLabel", this.edgeLabels);
    this.addNew(this.createLabel, "edgeNumberLabel", this.edgeNumberLabels);
    this.addNew(this.createLabel, "angleLabel", this.angleLabels);
    // this.updateSidesLength();
    // this.sidesLength = [];
    this.updateNorthAngles();
  }

  addPoint(point: any): void {
    if (point.x != null) {
      point = { position: point };
    } else if (point instanceof Array) {
      point = { position: new THREE.Vector3(...point) };
    }
    this.points.push(point);
  }

  // updateSidesLength() {
  //   this.sidesLength = [];
  //   for (let i = 0; i < this.edgeLabels.length; i++) {
  //     const edgeLabel = this.edgeLabels[i].text;
  //     if (edgeLabel !== undefined) {
  //       this.sidesLength.push(parseFloat(edgeLabel.split(" ")[0]));
  //     }
  //   }
  // }

  addNew(fnToCreate: any, objectName: string, theList: any[]): void {
    const object = fnToCreate(objectName);
    this.add(object);
    theList.push(object);
  }

  createEdge(edgeType: string, point: any = undefined, nextPoint: any = undefined): any {
    const lineGeometry = new THREE.BufferGeometry();
    const lineMaterial = new THREE.LineBasicMaterial({
      color: Colors[edgeType],
      linewidth: Properties[edgeType].lineWidth,
    });
    const edge = new THREE.Line(lineGeometry, lineMaterial);
    edge.name = edgeType;

    const pointAtOrigin = new THREE.Vector3(0, 0, 0);
    point = point || pointAtOrigin.clone();
    nextPoint = nextPoint || pointAtOrigin.clone();
    this.updateEdge(point, nextPoint, edge);
    return edge;
  }

  createSphere(sphereType: string): any {
    const sphereGeometry = new THREE.SphereGeometry(0.3, 10, 10);
    const sphere = new THREE.Mesh(sphereGeometry);
    (sphere.material as any).color = Colors[sphereType];
    sphere.name = sphereType;
    return sphere;
  }

  createArc(arcType: string): any {
    const arcGeometry = new THREE.CircleGeometry(0, 328, 0, 0);
    const arcMaterial = Materials[arcType];
    const angleArc = new THREE.Line(arcGeometry, arcMaterial);
    angleArc.name = arcType; //"angleArc";
    angleArc.rotation.x = Math.PI / 2;
    return angleArc;
  }

  createLabel(labelType: string, visibility: boolean = false): any {
    const label = new TextSprite();
    label.setBorderColor(Properties[labelType].border);
    label.setBackgroundColor(Properties[labelType].background);
    label.setTextColor(Properties[labelType].text);
    const s = Properties[labelType].scale;
    label.scale.set(s, s, s);
    label.material.depthTest = false;
    label.visible = visibility;
    label.name = labelType;
    label.fontsize = Properties[labelType].fontsize;
    if (Properties[labelType].borderThickness) {
      label.setBorderThickness(Properties[labelType].borderThickness);
    }
    return label;
  }

  updateNorthAngles(): void {
    this.northAngles = [];
    this.northAnglesSupport = [];
    for (let i = 0; i < this.angleLabels.length; i++) {
      const angleLabel = this.angleLabels[i].text;
      if (angleLabel !== undefined && !this.skipEdges.includes(i)) {
        this.northAngles.push(parseFloat(angleLabel.split(" ")[0]));
      }
      if (angleLabel !== undefined) {
        this.northAnglesSupport.push(parseFloat(angleLabel.split(" ")[0]));
      }
    }
  }

  setPosition(index: number, position: any): void {
    let point = this.points[index];
    point.position.copy(position);
    //return if shift key is pressed
    if ((window as any).event.shiftKey) {
      this.update();
      return;
    }
    //snap angles to nearest 45 degrees
    if (index > 0) {
      //snap angle
      let snapAngle = SNAP_ANGLE_RADIAN;
      let snapInch = SNAP_DISTANCE_IN;
      let previousPoint = this.points[index - 1];
      let angle = this.findAngleFromNorth(previousPoint, point);
      let snappedAngle = Math.round(angle / snapAngle) * snapAngle;
      let axisAlongToMove = new THREE.Vector3(0, 0, -1);
      axisAlongToMove.applyAxisAngle(new THREE.Vector3(0, 1, 0), -snappedAngle);
      let radius = this.distance(point, previousPoint);

      let radiusInInches =
        this.unit === "ft" ? (radius * 12) / snapInch : radius / snapInch;
      let snappedRadius =
        this.unit === "ft"
          ? (Math.round(radiusInInches) * snapInch) / 12
          : Math.round(radiusInInches) * snapInch;

      let supportObject = new THREE.Object3D();
      supportObject.position.copy(previousPoint.position);
      supportObject.translateOnAxis(axisAlongToMove, snappedRadius);
      point.position.copy(supportObject.position);
    }
    //snap position to nearest ft for first placement of point
    if (index === 0) {
      let newPosition = point.position.clone();
      newPosition.x = Math.round(newPosition.x);
      newPosition.y = Math.round(newPosition.y);
      newPosition.z = Math.round(newPosition.z);
      point.position.copy(newPosition);
    }

    this.update();

    // this.updateNorthAngles();
  }

  removeMarker(index: number): void {
    this.points.splice(index, 1);
    let edgeIndex = index === 0 ? 0 : index - 1;
    this.removeObjectFromSceneAndList(this.spheres, index);
    this.removeObjectFromSceneAndList(this.edges, edgeIndex);
    this.removeObjectFromSceneAndList(this.angleEdges, edgeIndex);
    this.removeObjectFromSceneAndList(this.edgeLabels, edgeIndex);
    this.removeObjectFromSceneAndList(this.edgeNumberLabels, edgeIndex);
    this.removeObjectFromSceneAndList(this.angleArcs, edgeIndex);
    this.removeObjectFromSceneAndList(this.angleLabels, index);
    this.removeObjectFromSceneAndList(this.angleLabels, index - 1);
    this.update();
    this.updateNorthAngles();
  }

  removeObjectFromSceneAndList(theList: any[], index: number): void {
    this.remove(theList[index]);
    theList.splice(index, 1);
  }

  findAngleFromNorth(cornerPoint: any, point2: any): number {
    //point, next
    //point, prev, next
    let zNeg = new THREE.Vector3(0, 0, -1);
    let xPos = new THREE.Vector3(1, 0, 0);

    let v1 = this.subVectors(point2, cornerPoint);

    // avoid the error printed by threejs if denominator is 0
    const angleFromx = v1.angleTo(xPos);
    const denominator = Math.sqrt(v1.lengthSq() * zNeg.lengthSq());
    if (denominator === 0) {
      return 0;
    } else {
      return angleFromx > Math.PI / 2
        ? 2 * Math.PI - v1.angleTo(zNeg)
        : v1.angleTo(zNeg);
    }
  }

  subVectors(point1: any, point2: any): THREE.Vector3 {
    point1 = point1.position || point1;
    point2 = point2.position || point2;
    return new THREE.Vector3().subVectors(point1, point2);
  }

  findAngleBetweenLines(cornerPoint: any, point1: any, point2: any): number {
    //point, prev, next
    let v1 = this.subVectors(point1, cornerPoint);
    let v2 = this.subVectors(point2, cornerPoint);

    // avoid the error printed by threejs if denominator is 0
    const denominator = Math.sqrt(v1.lengthSq() * v2.lengthSq());
    if (denominator === 0) {
      return 0;
    } else {
      return v1.angleTo(v2);
    }
  }

  createAngleArcGeometry(point: any, nextPoint: any): THREE.CircleGeometry {
    return new THREE.CircleGeometry(
      2,
      328,
      -Math.PI / 2,
      this.findAngleFromNorth(point, nextPoint)
    );
  }

  updateAngleArc(point: any, nextPoint: any, angleArc: any): void {
    angleArc.position.copy(point.position);
    angleArc.geometry = this.createAngleArcGeometry(point, nextPoint);
    angleArc.geometry.verticesNeedUpdate = true;
    angleArc.geometry.computeBoundingSphere();
  }

  findQuaterInchString(distance: number, inchNumber: number): string {
    let quaterNumber8 = Math.round((((distance % 1) * 12) % 1) * 8);
    let quaterInchString: string;

    if (quaterNumber8 === 0) {
      quaterInchString = "";
    } else if (quaterNumber8 % 2 === 1) {
      quaterInchString = `-${quaterNumber8}/8`;
    } else {
      if (quaterNumber8 === 8) {
        quaterInchString = "";
        inchNumber += 1;
      } else if (quaterNumber8 === 4) {
        quaterInchString = "-1/2";
      } else {
        quaterInchString = `-${quaterNumber8 / 2}/4`;
      }
    }

    return quaterInchString;
  }

  findEdgeLabelText(distance: number, unit: string): string {
    const distInEightInch = Math.round(distance * 12 * 8);
    const totalInches = Math.floor(distInEightInch / 8);

    let inchNumber = Math.floor((distance % 1) * 12);
    let quaterInchString = this.findQuaterInchString(distance, inchNumber); //1/4 or 1/8
    let edgeLabelText: string;

    if (unit === "ft") {
      edgeLabelText = `${Math.floor(
        distance
      )}' ${inchNumber}${quaterInchString}"`;
    } else {
      edgeLabelText = `${totalInches}${quaterInchString}"`;
    }
    return edgeLabelText;
  }

  updateLabelPositionToCenter(point: any, nextPoint: any, label: any): void {
    const pointPosition = point.position || point;
    const nextPointPosition = nextPoint.position || nextPoint;
    const center = new THREE.Vector3()
      .addVectors(pointPosition, nextPointPosition)
      .multiplyScalar(0.5);
    label.position.copy(center);
  }

  distance(point1: any, point2: any): number {
    point1 = point1.position || point1;
    point2 = point2.position || point2;
    return point1.distanceTo(point2);
  }

  updateDistanceText(point: any, nextPoint: any, edgeLabel: any, unit: string): void {
    let distance = this.distance(point, nextPoint);
    const edgeLabelText = this.findEdgeLabelText(distance, unit);
    edgeLabel.setText(edgeLabelText);
  }
  updateLabelPosNText(point: any, nextPoint: any, label: any, unit: string, index: number = -1): void {
    //  this.updateEdgeNumberText(i, edgeNumber);
    this.updateLabelPositionToCenter(point, nextPoint, label);
    if (index !== -1) {
      this.updateEdgeNumberText(index, label);
    } else {
      this.updateDistanceText(point, nextPoint, label, unit);
    }
  }

  updateAngleLabelPosNText(point: any, nextPoint: any, previousPoint: any, angleLabel: any): void {
    this.updateAngleLabelPos(point, nextPoint, previousPoint, angleLabel);
    this.updateAngleLabelText(point, nextPoint, angleLabel);
  }

  updateAngleLabelPos(point: any, nextPoint: any, previousPoint: any, angleLabel: any): void {
    point = point.position || point;
    nextPoint = nextPoint.position || nextPoint;
    previousPoint = previousPoint.position || previousPoint;

    let dir = nextPoint.clone().sub(previousPoint);
    dir.multiplyScalar(0.5);
    dir = previousPoint.clone().add(dir).sub(point).normalize();

    let dist = Math.min(
      this.distance(previousPoint, point),
      this.distance(point, nextPoint)
    );
    dist = dist / 9;

    let labelPos = point.clone().add(dir.multiplyScalar(dist));
    angleLabel.position.copy(labelPos);
  }

  inDegree(angle: number): number {
    return (angle * 180) / Math.PI;
  }

  inRadian(angle: number): number {
    return (angle * Math.PI) / 180;
  }

  updateAngleLabelText(point: any, nextPoint: any, angleLabel: any): void {
    const angle = this.findAngleFromNorth(point, nextPoint);
    const msg = this.inDegree(angle).toFixed(1) + "°";
    angleLabel.setText(msg);
  }

  update(): void {
    if (this.points.length === 0) {
      return;
    } else if (this.points.length === 1) {
      let point = this.points[0];
      let position = point.position;
      this.spheres[0].position.copy(position);
      this.spheres[0].visible = false;
      return;
    }
    this.sidesLength = [];
    this.sidesLengthSupport = [];
    let lastIndex = this.points.length - 1;
    this.drawing.visible = false;

    for (let i = 0; i < this.points.length; i++) {
      let { index, point, nextPoint, previousPoint } =
        this.findPointsAndIndices(i);

      // spheres
      let sphere = this.spheres[index];
      sphere.visible = true;
      sphere.position.copy(point.position);

      if (i < lastIndex) {
        //update sides length for to be seen in the forms and storing in the array
        {
          let distance = this.distance(point, nextPoint);
          if (i < lastIndex - 1 && !this.skipEdges.includes(i)) {
            this.sidesLength.push(distance);
          }
          this.sidesLengthSupport.push(distance);
        }

        // edges
        {
          let edge = this.edges[index];
          this.updateEdge(point, nextPoint, edge);
          this.updateVisibility(index, lastIndex, edge);
        }

        //angle support line from north
        {
          let angleEdge = this.angleEdges[index];
          this.updateEdge(point, new THREE.Vector3(0, 0, -5), angleEdge, false);
          this.updateVisibility(index, lastIndex, angleEdge);
        }

        //angle arcs
        {
          let angleArc = this.angleArcs[index];
          this.updateAngleArc(point, nextPoint, angleArc);
          this.updateVisibility(index, lastIndex, angleArc);
        }

        // edge labels
        {
          let edgeLabel = this.edgeLabels[i];
          this.updateLabelPosNText(point, nextPoint, edgeLabel, this.unit);
          this.updateVisibility(index, lastIndex, edgeLabel);
        }

        //edge number labels
        {
          let edgeNumber = this.edgeNumberLabels[i];
          this.updateLabelPosNText(point, nextPoint, edgeNumber, "", i);
          this.updateVisibility(index, lastIndex, edgeNumber);

          const { axisPerp } = this.findAxesPerpAndAlign(point, nextPoint);
          edgeNumber.translateOnAxis(axisPerp, 5);
        }

        // angle labels
        {
          let angleLabel = this.angleLabels[i];
          angleLabel.visible = this.points.length >= 3;
          this.updateAngleLabelPosNText(
            point,
            nextPoint,
            previousPoint,
            angleLabel
          );
          this.updateVisibility(index, lastIndex, angleLabel);
        }
      }
    }
  }

  findEdgeNumber(index: number): number {
    const i = index;
    const offsetEdgeNumber = this.skipEdges.reduce((a: number, b: number) => {
      return b < i ? a + 1 : a;
    }, 0);
    return i + 1 - offsetEdgeNumber;
  }

  updateEdgeNumberText(index: number, edge: any): void {
    const edgeNumber = this.findEdgeNumber(index);
    edge.setText(`${edgeNumber}`);
  }

  createPointsFromCurrentAndNextPoint(point: any, nextPoint: any, isNextPoint: boolean): THREE.Vector3[] {
    const points: THREE.Vector3[] = [];
    points.push(new THREE.Vector3(0, 0, 0));
    const pointPosition = point.position || point;
    const nextPointPosition = nextPoint.position || nextPoint;
    isNextPoint
      ? points.push(nextPointPosition.clone().sub(pointPosition))
      : points.push(nextPointPosition);
    return points;
  }

  updateVisibility(index: number, lastIndex: number, object: any): void {
    let visibility = object.visibility;
    if (index === lastIndex - 1) {
      visibility = !(window as any).event.shiftKey;
    }
    if (this.skipEdges.includes(index)) {
      visibility = false;
    }
    object.visible = visibility;
  }

  updateEdge(point: any, nextPoint: any, edge: any, isNextPoint: boolean = true): void {
    const points = this.createPointsFromCurrentAndNextPoint(
      point,
      nextPoint,
      isNextPoint
    );

    const pointPosition = point.position || point;
    edge.position.copy(pointPosition);
    edge.geometry.setFromPoints(points);
    edge.geometry.verticesNeedUpdate = true;
    edge.geometry.computeBoundingSphere();
    edge.computeLineDistances();
  }

  findPointsAndIndices(i: number): any {
    const lastIndex = this.points.length - 1;
    const index = i;
    const nextIndex = i + 1 > lastIndex ? 0 : i + 1;
    const previousIndex = i === 0 ? lastIndex : i - 1;

    const point = this.points[index];
    const nextPoint = this.points[nextIndex];
    const previousPoint = this.points[previousIndex];

    return { index, previousIndex, point, nextPoint, previousPoint };
  }

  findAxesPerpAndAlign(point: any, nextPoint: any): any {
    point = point.position || point;
    nextPoint = nextPoint.position || nextPoint;
    const axisPerp = new THREE.Vector3();
    const axisAlign = new THREE.Vector3()
      .add(nextPoint.clone())
      .sub(point.clone())
      .normalize();
    const axisY = new THREE.Vector3(0, 1, 0);
    axisPerp.crossVectors(axisY, axisAlign).normalize();
    return { axisPerp, axisAlign, axisY };
  }

  createDimLine(point1: any, point2: any, material: any): any {
    const geometry = new THREE.BufferGeometry().setFromPoints([point1, point2]);
    const dimensionLine = new THREE.Line(geometry, material);
    dimensionLine.computeLineDistances();
    return dimensionLine;
  }

  createAllDimLines(point1: any, point2: any, point: any, nextPoint: any, material: any): any {
    point = point.position || point;
    nextPoint = nextPoint.position || nextPoint;
    const dimLine = this.createDimLine(point1, point2, material);
    const dimSupportLine1 = this.createDimLine(point, point1, material);
    const dimSupportLine2 = this.createDimLine(nextPoint, point2, material);
    return { dimLine, dimSupportLine1, dimSupportLine2 };
  }

  isSpigotInverted(index: number): boolean {
    return index === 0 || this.skipEdges.includes(index - 1);
  }

  createSpigotDirectionArrow(point1: any, point2: any, index: number): any {
    let distance = this.distance(point1, point2);

    const isInverted = this.isSpigotInverted(index);
    const arrowStartPoint = isInverted
      ? point1.clone().sub(point2.clone())
      : point2.clone().sub(point1.clone());
    const arrowEndPoint = isInverted ? point2 : point1;

    const arrow = new THREE.ArrowHelper(
      arrowStartPoint,
      arrowEndPoint,
      distance,
      Colors.arrow,
      2,
      0.5
    );
    return arrow;
  }

  findEndPoints(point: any, nextPoint: any, distanceOffset: number): any {
    const { axisPerp } = this.findAxesPerpAndAlign(point, nextPoint);
    point = point.position || point;
    nextPoint = nextPoint.position || nextPoint;

    const object1 = new THREE.Object3D();
    const object2 = new THREE.Object3D();
    object1.position.copy(point.clone());
    object1.translateOnAxis(axisPerp, distanceOffset);
    object2.position.copy(nextPoint.clone());
    object2.translateOnAxis(axisPerp, distanceOffset);

    const point1 = object1.position.clone();
    const point2 = object2.position.clone();
    return { point1, point2 };
  }

  addDimLinesNSpigotArrow(i: number, point: any, nextPoint: any, point1: any, point2: any): void {
    const material = Materials.dimensionLine;

    const { dimLine, dimSupportLine1, dimSupportLine2 } =
      this.createAllDimLines(point1, point2, point, nextPoint, material);

    dimLine.visible = !this.skipEdges.includes(i);
    dimSupportLine1.visible = !this.skipEdges.includes(i);
    dimSupportLine2.visible = !this.skipEdges.includes(i);
    this.drawing.add(dimLine, dimSupportLine1, dimSupportLine2);

    const arrow = this.createSpigotDirectionArrow(point1, point2, i);
    arrow.visible = !this.skipEdges.includes(i);
    dimLine.add(arrow);
  }

  addLabelInFtFinal(): void {
    // label in ft
    // let edgeLabel2 = this.createLabel("edgeLengthLabelFinal");
    // let objectSupportforInLabel = new THREE.Object3D();
    // objectSupportforInLabel.position.copy(center.clone());
    // objectSupportforInLabel.translateOnAxis(axisPerp, -8);
    // edgeLabel2.position.copy(objectSupportforInLabel.position);
    // let edgeLabelTextFt = this.findEdgeLabelText(distance, "in");
    // edgeLabel2.setText(edgeLabelTextFt);
    // edgeLabel2.visible = !this.skipEdges.includes(i);
    // this.drawing.add(edgeLabel2);
  }

  snapParam(originalNumber: number, snapNumber: number): number {
    return Math.round(originalNumber / snapNumber) * snapNumber;
  }

  updateFinalDrawing(distanceFromGlassPanel: number): void {
    //Distance from GP = 0, 1 (outside) or -2.25 (inside)
    if (this.points.length === 0 || this.points.length === 1) return;

    this.sidesLengthforQuote = [];
    let lastIndex = this.points.length - 1;
    this.drawing.visible = true;
    this.drawing.children.forEach((child: any) => this.drawing.remove(child));

    const cornerAngles: any = this.createCornerAngleTemplate();

    for (let i = 0; i <= lastIndex - 1; i++) {
      let { index, point, previousIndex, nextPoint } =
        this.findPointsAndIndices(i);

      //floor edge
      {
        const edge = this.createEdge("edgeFinal", point, nextPoint);
        this.drawing.add(edge);
        edge.visible = !this.skipEdges.includes(i);
      }

      //dimensionLine
      //create dimension Lines //spigot arrow, edge distance label
      {
        //distance can either be 0 or -2.25
        //distance offset is 0 for 0 and 2.25 for -2.25
        const distanceOffset = distanceFromGlassPanel >= 0 ? 0 : 2.25;
        const { point1, point2 } = this.findEndPoints(
          point,
          nextPoint,
          distanceOffset
        );
        this.addDimLinesNSpigotArrow(i, point, nextPoint, point1, point2);

        // dimension labels in
        {
          const edgeLabel = this.createLabel("edgeLengthLabelFinal");
          this.updateLabelPosNText(point1, point2, edgeLabel, "in");
          edgeLabel.visible = !this.skipEdges.includes(i);
          this.drawing.add(edgeLabel);
          // this.addLabelInFtFinal();
        }
      }

      //create edge number labels
      {
        const edgeLabel = this.createLabel("edgeNumberLabelFinal");
        const { point1, point2 } = this.findEndPoints(point, nextPoint, 5);
        this.updateLabelPosNText(point1, point2, edgeLabel, "", i);
        this.drawing.add(edgeLabel);
        edgeLabel.visible = !this.skipEdges.includes(i);
      }

      //finding corner angles details// not adding new in drawing
      {
        cornerAngles[index].start = this.findStartAngleNType(index);
        const prevIndex = index === 0 ? previousIndex - 1 : previousIndex;
        cornerAngles[prevIndex].end = cornerAngles[index].start;
      }

      //make previous drawings made with update() invisible

      this.spheres[i].visible = false; //original sphere invisible
      this.edges[i].visible = false; // edges
      this.angleEdges[i].visible = false; //angle support line from north
      this.angleArcs[i].visible = false; //angle arcs
      this.edgeLabels[i].visible = false; // edge labels
      this.edgeNumberLabels[i].visible = false; //edge number labels
      this.angleLabels[i].visible = false; // angle labels
    }

    // creating updated glass panels and angles arc
    for (let i = 0; i < lastIndex; i++) {
      const { index, point, nextPoint } = this.findPointsAndIndices(i);
      const cornerAnglesInfo = cornerAngles[i];

      //create glass panels
      const sideLengthIn = this.distance(point, nextPoint) * 12; //always in ft
      //snapped to 1/8th inch
      const sideLengthinInches = this.snapParam(sideLengthIn, SNAP_DISTANCE_IN);
      const adjustedSideLength =
        sideLengthinInches + this.cornerSideLengthAdjustment(cornerAnglesInfo, distanceFromGlassPanel);

      if (!this.skipEdges.includes(index)) {
        this.sidesLengthforQuote.push([
          sideLengthinInches,
          adjustedSideLength.toFixed(1),
        ]);
      }

      const panelsInfo = this.calculatePanelPositions(
        adjustedSideLength,
        this.spigotDistance(cornerAnglesInfo.start, distanceFromGlassPanel) / 2 - 10
      );

      for (let j = 0; j < panelsInfo.length; j++) {
        const panel = new THREE.Mesh();
        panel.visible = !this.skipEdges.includes(index);
        this.drawing.add(panel);

        //glass panel geometry and material and position
        const panelPos = panelsInfo[j];
        this.updatePanelGeometryNMaterial(panel, panelPos, index);
        this.updatePanelPosition(panel, i, panelPos, distanceFromGlassPanel);

        //panel label
        this.addPanelLabel(panelPos, panel);

        //create spigot edges
        {
          const spigotMeshFirst = this.createSpigotMesh();
          const spigotMeshLast = this.createSpigotMesh();
          this.updateSpigotPosition(spigotMeshFirst, panelPos, "first");
          this.updateSpigotPosition(spigotMeshLast, panelPos, "last");
          panel.add(spigotMeshFirst, spigotMeshLast);

          //spigot labels (positions)
          const label1 = this.createLabel("spigotLabel", true);
          label1.translateZ(-0.5);
          spigotMeshFirst.add(label1);

          const label2 = this.createLabel("spigotLabel", true);
          label2.translateZ(-0.5);
          spigotMeshLast.add(label2);

          const data = { i, j, label1, label2 };
          this.updateSpigotLabel(data, panelsInfo, cornerAnglesInfo, distanceFromGlassPanel);
        }
      }
    }
  }

  updateSpigotLabel(data: any, panelsInfo: any[], cornerAnglesInfo: any, distanceFromGlassPanel: number): void {
    const { i, j, label1, label2 } = data;
    const panelPos = panelsInfo[j];
    const isSpigotInverted = i === 0 || this.skipEdges.includes(i - 1);
    const corner = isSpigotInverted
      ? cornerAnglesInfo.end
      : cornerAnglesInfo.start;

    const beginSpigotDistance = `${this.spigotDistance(corner, distanceFromGlassPanel) / 2}`;
    const secondSpigotDistance = `${panelPos.width * 12 - 20}`;

    const condition = isSpigotInverted ? j !== panelsInfo.length - 1 : j !== 0;
    const firstLabel = isSpigotInverted ? label1 : label2;
    const secondLabel = isSpigotInverted ? label2 : label1;

    firstLabel.setText(condition ? "21" : beginSpigotDistance);
    secondLabel.setText(secondSpigotDistance);
  }

  updateSpigotPosition(spigotMesh: any, panelPos: any, spigotLocation: string): void {
    let xPos = panelPos.width / 2 - 10 / 12;
    if (spigotLocation === "last") {
      xPos *= -1;
    }
    const zPos = -PANEL_HEIGHT / 2 + SPIGOT_LENGTH / 4;
    spigotMesh.position.set(xPos, 0.01, zPos);
  }

  addPanelLabel(panelPos: any, panel: any): void {
    const panelLabel = this.createLabel("panelLengthLabel", true);
    panelLabel.setText(`${panelPos.width * 12}"`); //in inches
    panel.add(panelLabel);
  }

  createSpigotMesh(): any {
    const spigotGeometry = new THREE.BoxGeometry(0.05, 0.000001, SPIGOT_LENGTH);
    const spigotMaterial = Materials.spigot;
    const spigotMesh: any = new THREE.Mesh(spigotGeometry, spigotMaterial);
    spigotMesh.label = "spigot";
    return spigotMesh;
  }

  updatePanelPosition(panel: any, i: number, panelPos: any, offset: number): void {
    const { point, nextPoint } = this.findPointsAndIndices(i);
    const { axisAlign } = this.findAxesPerpAndAlign(point, nextPoint);
    //align the panel in edge's direction
    panel.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), axisAlign);
    //move to start point of edge
    panel.position.copy(point.position.clone());
    //move the panel along edge to closer position
    panel.translateOnAxis(new THREE.Vector3(1, 0, 0), panelPos.x);
    //move the panel's edge to near line's edge
    panel.translateOnAxis(
      new THREE.Vector3(0, 0, -1),
      offset !== 0
        ? ((PANEL_HEIGHT / 2) * offset) / Math.abs(offset) + offset / 12
        : PANEL_HEIGHT / 2
    );
  }

  updatePanelGeometryNMaterial(panel: any, panelPos: any, index: number): void {
    const panelGeometry = new THREE.BoxGeometry(
      panelPos.width,
      0.000001,
      PANEL_HEIGHT
    );
    panel.geometry = panelGeometry;
    panel.material = index % 2 === 0 ? Materials.panelEven : Materials.panelOdd;
  }

  spigotDistance(corner: any, distanceFromGlassPanel: number): number {
    return findSpigotDistance(distanceFromGlassPanel)[corner.type][
      this.snapParam(corner.angle, SNAP_ANGLE_DEGREE)
    ];
  }

  cornerSideLengthAdjustment(cornerAnglesInfo: any, distanceFromGlassPanel: number): number {
    const adjustedCornerSideLength = (cornerType: string): number => {
      const corner = cornerAnglesInfo[cornerType];
      const spigotDistance = this.spigotDistance(corner, distanceFromGlassPanel);
      return 11 - spigotDistance / 2;
    };
    return adjustedCornerSideLength("start") + adjustedCornerSideLength("end");
  }

  findStartAngleNType(index: number): any {
    let { point, nextPoint, previousPoint } = this.findPointsAndIndices(index);

    const isCornerOfSpan =
      index === 0 ||
      this.skipEdges.includes(index - 1) ||
      this.skipEdges.includes(index);

    const nextVector = this.subVectors(nextPoint, point);
    const previousVector = this.subVectors(previousPoint, point);

    //angle diff is inside or outside corner angle
    const angleDiffInDegree = this.inDegree(nextVector.angleTo(previousVector));
    //first this.skipEdges.includes(index) is to take care of last point of edge before skipped point
    //second this.skipEdges.includes(index -1) is to take care of first point of edge after skipped point
    const startAngle = isCornerOfSpan
      ? 0
      : this.snapParam(angleDiffInDegree, SNAP_ANGLE_DEGREE);

    const previousVectorfromNextVector = nextVector
      .clone()
      .applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        (angleDiffInDegree * Math.PI) / 180
      );
    //this tells us if the corner is inside or outside
    const alignedAngle =
      (previousVectorfromNextVector.angleTo(previousVector) * 180) / Math.PI;

    const startAngleType = isCornerOfSpan
      ? "none"
      : alignedAngle === 0
      ? "inside"
      : "outside";
    return { angle: startAngle, type: startAngleType };
  }

  createCornerAngleTemplate(): any {
    const cornerAnglesArray = Array.from(
      { length: this.points.length - 1 },
      () => ({ start: {}, end: {} })
    );
    return Object.assign({}, cornerAnglesArray);
  }

  findPointInBetweenByPerc(pointA: any, pointB: any, percentage: number): any {
    var dir = pointB.clone().sub(pointA);
    var len = dir.length();
    dir = dir.normalize().multiplyScalar(len * percentage);
    return pointA.clone().add(dir);
  }

  calculatePanelPositions(sideLengthinInches: number, firstGap: number): any[] {
    const panelInfo = glassCalculator(sideLengthinInches);
    const smallPanelWidth = panelInfo[0];
    const largePanelWidth = panelInfo[0] + 2;

    const noOfSmallPanels = panelInfo[1];
    const noOfLargePanels = panelInfo[2];
    const totalPanels = panelInfo[3];

    const availableGap =
      sideLengthinInches -
      smallPanelWidth * noOfSmallPanels -
      largePanelWidth * noOfLargePanels -
      totalPanels -
      1;

    let xPos = smallPanelWidth / 2; //the rectangle is centered need to move by width/2
    const dividedGap = availableGap / (totalPanels - 1);

    xPos += firstGap; //add first gap value

    const panelsInfo: any[] = [];
    for (let i = 1; i <= noOfSmallPanels; i++) {
      if (i !== totalPanels) {
        const smallPanelInfo = { x: xPos / 12, width: smallPanelWidth / 12 };

        panelsInfo.push(smallPanelInfo);
        xPos += smallPanelWidth;
        xPos += 1 + dividedGap; //add 1 in + divided gap
      }
    }

    if (noOfLargePanels > 0) {
      //account for larger width
      xPos += 1;
    }

    for (let i = 1; i <= noOfLargePanels; i++) {
      if (i !== totalPanels - noOfSmallPanels) {
        const largePanelInfo = { x: xPos / 12, width: largePanelWidth / 12 };
        panelsInfo.push(largePanelInfo);
        xPos += largePanelWidth;
        xPos += 1 + dividedGap; //add 1 inch + divided gap
      }
    }

    const lastPanelWidth =
      noOfLargePanels > 0 ? largePanelWidth : smallPanelWidth;
    {
      xPos += 0;
      const lastPanelInfo = { x: xPos / 12, width: lastPanelWidth / 12 };
      panelsInfo.push(lastPanelInfo);
      // xPos += lastPanelWidth;
      // xPos += 1;
    }

    return panelsInfo;
  }

  updateEdgeLabels(sidesLength: number[], northAngles: number[]): void {
    this.updateLabels(sidesLength, northAngles);
  }

  updateAngleLabels(sidesLength: number[], northAngles: number[]): void {
    this.updateLabels(sidesLength, northAngles);
  }

  updateLabels(sidesLength: number[], northAngles: number[]): void {
    const updatedSidesLength = [...this.sidesLengthSupport];
    const updatedNorthAngles = [...this.northAnglesSupport];
    let index = 0;
    for (let i = 0; i < updatedSidesLength.length; i++) {
      if (!this.skipEdges.includes(i)) {
        updatedSidesLength[i] = sidesLength[index];
        updatedNorthAngles[i] = northAngles[index];
        index++;
      }
    }
    const points: any[] = [];
    points.push(this.points[0]);
    for (let i = 0; i < updatedSidesLength.length; i++) {
      const point = points[points.length - 1]; //previous point
      const length = updatedSidesLength[i];
      const angle = updatedNorthAngles[i];
      const newPoint = this.findNewPoint(point, length, angle);
      points.push(newPoint);
    }
    this.points = points;
    this.update();
  }

  findNewPoint(point: any, length: number, angle: number): any {
    const newPoint = new THREE.Object3D();
    newPoint.position.set(point.position.x, point.position.y, point.position.z);

    const newAxis = new THREE.Vector3(0, 0, -1);
    const quaternion = new THREE.Quaternion();
    quaternion.setFromAxisAngle(
      new THREE.Vector3(0, -1, 0),
      (angle / 180) * Math.PI
    );
    newAxis.applyQuaternion(quaternion);
    newPoint.translateOnAxis(newAxis, length);

    return { position: newPoint.position };
  }

  findOffestForPanel(): void {
    //when outside corner
    /*
    when it is outside corner thwn we need 2in extra gap on that corner
    when it is inside corner then we can give extra 1.25in + 1 to the panel length
    */
  }
}
