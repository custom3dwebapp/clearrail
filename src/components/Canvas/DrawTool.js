import * as THREE from "three";
import { TextSprite } from "./TextSprite.js";
import glassCalculator from "../../utils/glassCalculator";
//import { Vector2 } from "three";

const PANEL_HEIGHT = 42 / 12; //ft //42in or 36 in
const SPIGOT_LENGTH = 1; //ft
const SNAP_DISTANCE = 1 / 8; //ft
const SNAP_ANGLE_RADIAN = Math.PI / 8;
const SNAP_ANGLE_DEGREE = 22.5;
//if the deck if less than 6' off the ground then customers can use 36" panels"

//a startpoint is found as = (spigotdistance / 2) - 10
//side length is found as = 11 - (spigotdistance / 2)

const SPIGOT_DISTANCES = {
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

const Colors = {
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

const Properties = {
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
    fontsize: 30,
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

const Materials = {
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
  constructior() {}

  init(scene, unit = "ft") {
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

  updateUnit(isUnitFt) {
    this.unit = isUnitFt ? "ft" : "in";
    this.update();
  }

  addMarker(point, skipEdge = false) {
    if (window.event.shiftKey || skipEdge) {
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

  addPoint(point) {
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

  addNew(fnToCreate, objectName, theList) {
    const object = fnToCreate(objectName);
    this.add(object);
    theList.push(object);
  }

  createEdge(edgeType, point = undefined, nextPoint = undefined) {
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

  createSphere(sphereType) {
    const sphereGeometry = new THREE.SphereGeometry(0.3, 10, 10);
    const sphere = new THREE.Mesh(sphereGeometry);
    sphere.material.color = Colors[sphereType];
    sphere.name = sphereType;
    return sphere;
  }

  createArc(arcType) {
    const arcGeometry = new THREE.CircleGeometry(0, 328, 0, 0);
    const arcMaterial = Materials[arcType];
    const angleArc = new THREE.Line(arcGeometry, arcMaterial);
    angleArc.name = arcType; //"angleArc";
    angleArc.rotation.x = Math.PI / 2;
    return angleArc;
  }

  createLabel(labelType, visibility = false) {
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

  updateNorthAngles() {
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

  setPosition(index, position) {
    let point = this.points[index];
    point.position.copy(position);
    //return if shift key is pressed
    if (window.event.shiftKey) {
      this.update();
      return;
    }
    //snap angles to nearest 45 degrees
    if (index > 0) {
      //snap angle
      let snapAngle = SNAP_ANGLE_RADIAN;
      let snapInch = SNAP_DISTANCE;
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

  removeMarker(index) {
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

  removeObjectFromSceneAndList(theList, index) {
    this.remove(theList[index]);
    theList.splice(index, 1);
  }

  findAngleFromNorth(cornerPoint, point2) {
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

  subVectors(point1, point2) {
    point1 = point1.position || point1;
    point2 = point2.position || point2;
    return new THREE.Vector3().subVectors(point1, point2);
  }

  findAngleBetweenLines(cornerPoint, point1, point2) {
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

  createAngleArcGeometry(point, nextPoint) {
    return new THREE.CircleGeometry(
      2,
      328,
      -Math.PI / 2,
      this.findAngleFromNorth(point, nextPoint)
    );
  }

  updateAngleArc(point, nextPoint, angleArc) {
    angleArc.position.copy(point.position);
    angleArc.geometry = this.createAngleArcGeometry(point, nextPoint);
    angleArc.geometry.verticesNeedUpdate = true;
    angleArc.geometry.computeBoundingSphere();
  }

  findQuaterInchString(distance, inchNumber) {
    let quaterNumber8 = Math.round((((distance % 1) * 12) % 1) * 8);
    let quaterInchString;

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

  findEdgeLabelText(distance, unit) {
    let inchNumber = Math.floor((distance % 1) * 12);
    let quaterInchString = this.findQuaterInchString(distance, inchNumber); //1/4 or 1/8
    let edgeLabelText;

    if (unit === "ft") {
      edgeLabelText = `${Math.floor(
        distance
      )}' ${inchNumber}${quaterInchString}"`;
    } else {
      edgeLabelText = `${
        inchNumber + Math.floor(distance) * 12
      }${quaterInchString}"`;
    }
    return edgeLabelText;
  }

  updateLabelPositionToCenter(point, nextPoint, label) {
    const pointPosition = point.position || point;
    const nextPointPosition = nextPoint.position || nextPoint;
    const center = new THREE.Vector3()
      .addVectors(pointPosition, nextPointPosition)
      .multiplyScalar(0.5);
    label.position.copy(center);
  }

  distance(point1, point2) {
    point1 = point1.position || point1;
    point2 = point2.position || point2;
    return point1.distanceTo(point2);
  }

  updateDistanceText(point, nextPoint, edgeLabel, unit) {
    let distance = this.distance(point, nextPoint);
    const edgeLabelText = this.findEdgeLabelText(distance, unit);
    edgeLabel.setText(edgeLabelText);
  }
  updateLabelPosNText(point, nextPoint, label, unit, index = -1) {
    //  this.updateEdgeNumberText(i, edgeNumber);
    this.updateLabelPositionToCenter(point, nextPoint, label);
    if (index !== -1) {
      this.updateEdgeNumberText(index, label);
    } else {
      this.updateDistanceText(point, nextPoint, label, unit);
    }
  }

  updateAngleLabelPosNText(point, nextPoint, previousPoint, angleLabel) {
    this.updateAngleLabelPos(point, nextPoint, previousPoint, angleLabel);
    this.updateAngleLabelText(point, nextPoint, angleLabel);
  }

  updateAngleLabelPos(point, nextPoint, previousPoint, angleLabel) {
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

  inDegree(angle) {
    return (angle * 180) / Math.PI;
  }

  inRadian(angle) {
    return (angle * Math.PI) / 180;
  }

  updateAngleLabelText(point, nextPoint, angleLabel) {
    const angle = this.findAngleFromNorth(point, nextPoint);
    const msg = this.inDegree(angle).toFixed(1) + "°";
    angleLabel.setText(msg);
  }

  update() {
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

  findEdgeNumber(index) {
    const i = index;
    const offsetEdgeNumber = this.skipEdges.reduce((a, b) => {
      return b < i ? a + 1 : a;
    }, 0);
    return i + 1 - offsetEdgeNumber;
  }

  updateEdgeNumberText(index, edge) {
    const edgeNumber = this.findEdgeNumber(index);
    edge.setText(`${edgeNumber}`);
  }

  createPointsFromCurrentAndNextPoint(point, nextPoint, isNextPoint) {
    const points = [];
    points.push(new THREE.Vector3(0, 0, 0));
    const pointPosition = point.position || point;
    const nextPointPosition = nextPoint.position || nextPoint;
    isNextPoint
      ? points.push(nextPointPosition.clone().sub(pointPosition))
      : points.push(nextPointPosition);
    return points;
  }

  updateVisibility(index, lastIndex, object) {
    let visibility = object.visibility;
    if (index === lastIndex - 1) {
      visibility = !window.event.shiftKey;
    }
    if (this.skipEdges.includes(index)) {
      visibility = false;
    }
    object.visible = visibility;
  }

  updateEdge(point, nextPoint, edge, isNextPoint = true) {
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

  findPointsAndIndices(i) {
    const lastIndex = this.points.length - 1;
    const index = i;
    const nextIndex = i + 1 > lastIndex ? 0 : i + 1;
    const previousIndex = i === 0 ? lastIndex : i - 1;

    const point = this.points[index];
    const nextPoint = this.points[nextIndex];
    const previousPoint = this.points[previousIndex];

    return { index, previousIndex, point, nextPoint, previousPoint };
  }

  findAxesPerpAndAlign(point, nextPoint) {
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

  createDimLine(point1, point2, material) {
    const geometry = new THREE.BufferGeometry().setFromPoints([point1, point2]);
    const dimensionLine = new THREE.Line(geometry, material);
    dimensionLine.computeLineDistances();
    return dimensionLine;
  }

  createAllDimLines(point1, point2, point, nextPoint, material) {
    point = point.position || point;
    nextPoint = nextPoint.position || nextPoint;
    const dimLine = this.createDimLine(point1, point2, material);
    const dimSupportLine1 = this.createDimLine(point, point1, material);
    const dimSupportLine2 = this.createDimLine(nextPoint, point2, material);
    return { dimLine, dimSupportLine1, dimSupportLine2 };
  }

  isSpigotInverted(index) {
    return index === 0 || this.skipEdges.includes(index - 1);
  }

  createSpigotDirectionArrow(point1, point2, index) {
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

  findEndPoints(point, nextPoint, distanceOffset) {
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

  addDimLinesNSpigotArrow(i, point, nextPoint, point1, point2) {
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

  addLabelInFtFinal() {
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

  snapAngle(angle, snapAngle) {
    return Math.round(angle / snapAngle) * snapAngle;
  }

  updateFinalDrawing(distanceFromGlassPanel) {
    if (this.points.length === 0 || this.points.length === 1) return;

    this.sidesLengthforQuote = [];
    let lastIndex = this.points.length - 1;
    this.drawing.visible = true;
    this.drawing.children.forEach((child) => this.drawing.remove(child));

    const cornerAngles = this.createCornerAngleTemplate();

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
        const distanceOffset = distanceFromGlassPanel >= 0 ? -1.5 : 1.5;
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
    for (let i = 0; i <= lastIndex; i++) {
      const { index, point, nextPoint } = this.findPointsAndIndices(i);

      const isSpigotInverted =
        index === 0 || this.skipEdges.includes(index - 1);
      //when we calculated inverted spigot positions?
      // if index = 0 and if this.skipEdges.includes(index -1)

      if (i < lastIndex) {
        const { axisAlign } = this.findAxesPerpAndAlign(point, nextPoint);

        //create glass panels
        {
          const sideLength = this.distance(point, nextPoint); //always in ft

          const snapAngle = SNAP_ANGLE_DEGREE;

          const sideLengthinInches =
            Math.round((sideLength * 12) / SNAP_DISTANCE) * SNAP_DISTANCE; //snapped to 1/8th inch

          const cornerAnglesInfo = cornerAngles[i];

          const adjustedSideLength =
            sideLengthinInches +
            11 -
            SPIGOT_DISTANCES[cornerAnglesInfo.start.type][
              Math.round(cornerAnglesInfo.start.angle / snapAngle) * snapAngle
            ] /
              2 +
            11 -
            SPIGOT_DISTANCES[cornerAnglesInfo.end.type][
              Math.round(cornerAnglesInfo.end.angle / snapAngle) * snapAngle
            ] /
              2;

          if (!this.skipEdges.includes(index))
            this.sidesLengthforQuote.push([
              sideLengthinInches,
              adjustedSideLength.toFixed(1),
            ]);

          const panelsInfo = this.calculatePanelPositions(
            adjustedSideLength,
            SPIGOT_DISTANCES[cornerAnglesInfo.start.type][
              Math.round(cornerAnglesInfo.start.angle / snapAngle) * snapAngle
            ] /
              2 -
              10
          );

          for (let j = 0; j < panelsInfo.length; j++) {
            const panelPos = panelsInfo[j];
            const panel = new THREE.Mesh();

            //glass panel geometry
            {
              const panelGeometry = new THREE.BoxGeometry(
                panelPos.width,
                0.000001,
                PANEL_HEIGHT
              );
              panel.geometry = panelGeometry;
              panel.material =
                index % 2 === 0 ? Materials.panelEven : Materials.panelOdd;
              //align the panel in edge's direction
              panel.quaternion.setFromUnitVectors(
                new THREE.Vector3(1, 0, 0),
                axisAlign
              );
              //move to start point of edge
              panel.position.copy(point.position.clone());
              //move the panel along edge to closer position
              panel.translateOnAxis(new THREE.Vector3(1, 0, 0), panelPos.x);
              //move the panel's edge to near line's edge
              panel.translateOnAxis(
                new THREE.Vector3(0, 0, -1),
                distanceFromGlassPanel !== 0
                  ? ((PANEL_HEIGHT / 2) * distanceFromGlassPanel) /
                      Math.abs(distanceFromGlassPanel) +
                      distanceFromGlassPanel / 12
                  : PANEL_HEIGHT / 2
              );

              this.drawing.add(panel);

              panel.visible = !this.skipEdges.includes(index);
            }

            //panel label
            var panelLabel = this.createLabel("panelLengthLabel", true);
            panelLabel.setText(`${panelPos.width * 12}"`);
            panel.add(panelLabel);

            //create spigot edges
            {
              const spigotFirstGeometry = new THREE.BoxGeometry(
                0.05,
                0.000001,
                SPIGOT_LENGTH
              );
              const spigotMaterial = Materials.spigot;
              const spigotMeshFirst = new THREE.Mesh(
                spigotFirstGeometry,
                spigotMaterial
              );
              const spigotMeshSecond = new THREE.Mesh(
                spigotFirstGeometry,
                spigotMaterial
              );

              spigotMeshFirst.label = "spigot";
              spigotMeshSecond.label = "spigot";

              spigotMeshFirst.position.set(
                panelPos.width / 2 - 10 / 12,
                0.01,
                -PANEL_HEIGHT / 2 + SPIGOT_LENGTH / 4
              );
              spigotMeshSecond.position.set(
                -panelPos.width / 2 + 10 / 12,
                0.01,
                -PANEL_HEIGHT / 2 + SPIGOT_LENGTH / 4
              );

              panel.add(spigotMeshFirst, spigotMeshSecond);

              //spigot labels (positions)
              const spigotLabelFirst = this.createLabel("spigotLabel", true);
              const spigotLabelSecond = this.createLabel("spigotLabel", true);

              if (isSpigotInverted) {
                if (j !== panelsInfo.length - 1)
                  spigotLabelFirst.setText("21"); //if not last panel
                else
                  spigotLabelFirst.setText(
                    `${
                      SPIGOT_DISTANCES[cornerAnglesInfo.end.type][
                        Math.round(cornerAnglesInfo.end.angle / snapAngle) *
                          snapAngle
                      ] / 2
                    }`
                  ); //if last panel //depends on corner angle

                spigotLabelSecond.setText(`${panelPos.width * 12 - 20}`);
              } else {
                spigotLabelFirst.setText(`${panelPos.width * 12 - 20}`);

                if (j !== 0)
                  spigotLabelSecond.setText("21"); //if not first panel
                else
                  spigotLabelSecond.setText(
                    `${
                      SPIGOT_DISTANCES[cornerAnglesInfo.start.type][
                        Math.round(cornerAnglesInfo.start.angle / snapAngle) *
                          snapAngle
                      ] / 2
                    }`
                  ); //if first panel - depends on corner angle
              }

              spigotLabelFirst.translateZ(-0.5);
              spigotMeshFirst.add(spigotLabelFirst);
              spigotLabelSecond.translateZ(-0.5);
              spigotMeshSecond.add(spigotLabelSecond);
            }
          }
        }

        //create angle arcs
        // if (index > 0) {
        //   // const cornerAnglesInfo = cornerAngles[i].start;

        //   // const northAngleNext = this.findAngleFromNorth(point, nextPoint);
        //   // const northAnglePrevious = this.findAngleFromNorth(
        //   //   point,
        //   //   previousPoint
        //   // );
        //   // const angleDiffInside = northAnglePrevious - northAngleNext;

        //   // const arcGeometry = new THREE.TorusGeometry(
        //   //   5,
        //   //   0.025,
        //   //   12,
        //   //   100,
        //   //   this.findAngleBetweenLines(point, previousPoint, nextPoint)
        //   // );
        //   // const arcMaterial = Materials.angleArc;
        //   // const angleArc = new THREE.Mesh(arcGeometry, arcMaterial);

        //   // angleArc.rotation.x = Math.PI / 2;
        //   // if (cornerAnglesInfo.type === "outside") {
        //   //   angleArc.rotation.z = northAngleNext - Math.PI / 2;
        //   // } else {
        //   //   angleArc.rotation.z = northAnglePrevious - Math.PI / 2;
        //   // }

        //   // angleArc.position.copy(point.position);

        //   // angleArc.geometry.verticesNeedUpdate = true;
        //   // angleArc.geometry.computeBoundingSphere();

        //   // this.drawing.add(angleArc);

        //   //angle label
        //   // {
        //   //   // let edgeNextAlignment = new THREE.Vector3()
        //   //   //   .add(nextPoint.position.clone())
        //   //   //   .sub(point.position.clone())
        //   //   //   .normalize();
        //   //   // let edgePreviousAlignment = new THREE.Vector3()
        //   //   //   .add(previousPoint.position.clone())
        //   //   //   .sub(point.position.clone())
        //   //   //   .normalize();
        //   //   // let angleCenterAlignment = new THREE.Vector3()
        //   //   //   .add(edgeNextAlignment)
        //   //   //   .add(edgePreviousAlignment)
        //   //   //   .normalize();

        //   //   //angle label
        //   //   // var angleLabel = this.createLabel("angleLabelFinal", true);
        //   //   // angleLabel.setText(
        //   //   //   `( ${cornerAnglesInfo.type} ${cornerAnglesInfo.angle}° )`
        //   //   // );
        //   //   // angleLabel.position.copy(point.position.clone());
        //   //   // angleLabel.translateOnAxis(angleCenterAlignment, -5);
        //   //   // this.drawing.add(angleLabel);
        //   // }
        // }
      }
    }
  }

  findStartAngleNType(index) {
    let { point, nextPoint, previousPoint } = this.findPointsAndIndices(index);

    const isCornerOfSpan =
      index === 0 ||
      this.skipEdges.includes(index - 1) ||
      this.skipEdges.includes(index);

    const nextVector = this.subVectors(nextPoint, point);
    const previousVector = this.subVectors(previousPoint, point);

    //angle diff is inside or outside corner angle
    const angleDiff = this.inDegree(nextVector.angleTo(previousVector));
    //first this.skipEdges.includes(index) is to take care of last point of edge before skipped point
    //second this.skipEdges.includes(index -1) is to take care of first point of edge after skipped point
    const startAngle = isCornerOfSpan
      ? 0
      : this.snapAngle(angleDiff, SNAP_ANGLE_DEGREE);

    const previousVectorfromNextVector = nextVector
      .clone()
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), angleDiff);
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

  createCornerAngleTemplate() {
    const cornerAngles = {};
    const lastIndex = this.points.length - 1;
    for (let i = 0; i <= lastIndex - 1; i++) {
      let { index, previousIndex } = this.findPointsAndIndices(i);

      // previousIndex = index - 1 for all cases excpt
      //previousIndex = lastIndex for index = 0
      //we want even previous index of last index-1 to be prevIndex for index = 0- becuase we dont need the last point but last point to create angle
      let prevIndex = index === 0 ? previousIndex - 1 : previousIndex;

      if (index === 0) {
        cornerAngles[prevIndex] = { start: {}, end: {} };
      }
      //we dont need cornerAngle for lastIndex-1 cause it is created in line 861 for lastIndex-1
      if (index !== lastIndex - 1) {
        cornerAngles[index] = { start: {}, end: {} };
      }
    }
    return cornerAngles;
  }

  findPointInBetweenByPerc(pointA, pointB, percentage) {
    var dir = pointB.clone().sub(pointA);
    var len = dir.length();
    dir = dir.normalize().multiplyScalar(len * percentage);
    return pointA.clone().add(dir);
  }

  calculatePanelPositions(sideLengthinInches, firstGap) {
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

    const panelsInfo = [];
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

  updateEdgeLabels(sidesLength, northAngles) {
    this.updateLabels(sidesLength, northAngles);
  }

  updateAngleLabels(sidesLength, northAngles) {
    this.updateLabels(sidesLength, northAngles);
  }

  updateLabels(sidesLength, northAngles) {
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
    const points = [];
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

  findNewPoint(point, length, angle) {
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

    return newPoint;
  }

  findOffestForPanel() {
    //when outside corner
    /*
    when it is outside corner thwn we need 2in extra gap on that corner
    when it is inside corner then we can give extra 1.25in + 1 to the panel length 
    */
  }
}
