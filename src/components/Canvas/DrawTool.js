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
const CORNER_ANGLES_ADJUSTMENT = {
  sideLength: {
    outside: {
      0: 0,
      45: -2,
      90: -2,
      135: -0.75,
      180: 0,
    },
    inside: {
      0: 0,
      45: 2.25,
      90: 2.25,
      135: 1.375,
      180: 0,
    },
    none: {
      0: 0,
    },
  },
  startPoint: {
    outside: {
      0: 1,
      45: 3,
      90: 3,
      135: 1.75,
      180: 1,
    },
    inside: {
      0: 1,
      45: -1.25,
      90: -1.25,
      135: -0.375,
      180: 1,
    },
    none: {
      0: 1,
    },
  },
};

export class Measure extends THREE.Object3D {
  constructior() {
    // super();
    // this.init(scene);
  }

  init(scene, unit = "ft") {
    this.name = "measure";
    this.sphereGeometry = new THREE.SphereGeometry(0.3, 10, 10);
    this.color = new THREE.Color(0xff0000);
    this.angleLineColor = new THREE.Color(0x06b6d4);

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
    console.log(point, "in add marker");

    if (point.x != null) {
      point = { position: point };
    } else if (point instanceof Array) {
      point = { position: new THREE.Vector3(...point) };
    }
    if (window.event.shiftKey || skipEdge)
      this.skipEdges.push(this.points.length - 2);
    this.points.push(point);

    {
      // sphere
      let sphere = new THREE.Mesh(
        this.sphereGeometry
        // ,
        // this.createSphereMaterial()
      );
      sphere.material.color = this.color;
      sphere.name = "sphere";
      // sphere.visible = false;
      this.add(sphere);
      this.spheres.push(sphere);
    }

    //edge{} and angle edge
    {
      // const points = [];
      // points.push(new THREE.Vector3(0, 0, 0));
      // points.push(new THREE.Vector3(0, 0, 0));

      // const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
      // const lineMaterial = new THREE.LineBasicMaterial({
      //   color: 0xff0000,
      //   linewidth: 2,
      // });
      // const edge = new THREE.Line(lineGeometry, lineMaterial);
      const point = new THREE.Vector3(0, 0, 0);
      const currentPoint = { position: point.clone() };
      const nextPoint = { position: point.clone() };
      const edge = this.createEdge(currentPoint, nextPoint);
      edge.name = "edge";
      this.add(edge);
      this.edges.push(edge);

      const angleEdge = new THREE.Line(
        edge.geometry.clone(),
        edge.material.clone()
      );
      // angleEdge.visible = true;
      angleEdge.name = "angleEdge";
      this.add(angleEdge);
      this.angleEdges.push(angleEdge);
    }

    {
      // angle arcs
      const arcGeometry = new THREE.CircleGeometry(0, 328, 0, 0);
      const arcMaterial = new THREE.LineBasicMaterial({
        color: this.angleLineColor,
        linewidth: 2,
      });
      const angleArc = new THREE.Line(arcGeometry, arcMaterial);
      // angleArc.visible = true;
      angleArc.name = "angleArc";
      angleArc.rotation.x = Math.PI / 2;
      this.add(angleArc);
      this.angleArcs.push(angleArc);
    }

    //edge labels
    {
      let edgeLabel = new TextSprite();
      edgeLabel.setBorderColor({ r: 0, g: 0, b: 0, a: 1.0 });
      edgeLabel.setBackgroundColor({ r: 0, g: 0, b: 0, a: 1.0 });
      edgeLabel.scale.set(8, 8, 8);
      edgeLabel.material.depthTest = false;
      edgeLabel.visible = false;
      edgeLabel.name = "edgeLabel";
      edgeLabel.fontsize = 16;
      this.edgeLabels.push(edgeLabel);
      this.add(edgeLabel);
    }

    // edge number label
    {
      let edgeNumberLabel = new TextSprite();
      edgeNumberLabel.setBorderColor({ r: 0, g: 0, b: 0, a: 0.001 });
      edgeNumberLabel.setBackgroundColor({ r: 128, g: 0, b: 0, a: 1.0 });
      edgeNumberLabel.scale.set(8, 8, 8);
      edgeNumberLabel.material.depthTest = false;
      edgeNumberLabel.visible = false;
      edgeNumberLabel.name = "edgeNumberLabel";
      edgeNumberLabel.fontsize = 16;
      this.edgeNumberLabels.push(edgeNumberLabel);
      this.add(edgeNumberLabel);
    }

    {
      // angle labels
      let angleLabel = new TextSprite();
      angleLabel.setBorderColor({ r: 0, g: 0, b: 0, a: 0.1 });
      angleLabel.setBackgroundColor({ r: 0, g: 0, b: 0, a: 0.1 });
      angleLabel.scale.set(8, 8, 8);
      angleLabel.fontsize = 16;
      angleLabel.material.depthTest = false;
      angleLabel.material.opacity = 1;
      angleLabel.visible = false;
      // angleLabel.visible = true;
      angleLabel.name = "angleLabel";
      this.angleLabels.push(angleLabel);
      this.add(angleLabel);
    }

    // this.updateSidesLength();
    // this.sidesLength = [];
    this.updateNorthAngles();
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
    //snap angles to nearest 45 degrees
    if (index > 0 && !window.event.shiftKey) {
      //snap angle
      let snapAngle = SNAP_ANGLE_RADIAN;
      let snapInch = SNAP_DISTANCE;
      let previousPoint = this.points[index - 1];
      let angle = this.getAngleFromNorth(previousPoint, point);
      let snappedAngle = Math.round(angle / snapAngle) * snapAngle;
      let axisAlongToMove = new THREE.Vector3(0, 0, -1);
      axisAlongToMove.applyAxisAngle(new THREE.Vector3(0, 1, 0), -snappedAngle);
      let radius = point.position.distanceTo(previousPoint.position);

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
    //snap position to nearest ft
    if (index === 0 && !window.event.shiftKey) {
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
    // let point = this.points[index];
    this.points.splice(index, 1);

    // let sphere = this.spheres[index];
    // this.remove(sphere);
    // this.spheres.splice(index, 1);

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

  getAngleFromNorth(cornerPoint, point2) {
    //point, next
    //point, prev, next
    let zNeg = new THREE.Vector3(0, 0, -1);
    let xPos = new THREE.Vector3(1, 0, 0);
    // let v1 = new THREE.Vector3().subVectors(
    //   point1.position,
    //   cornerPoint.position
    // );
    let v1 = new THREE.Vector3().subVectors(
      point2.position,
      cornerPoint.position
    );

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

  getAngleBetweenLines(cornerPoint, point1, point2) {
    //point, prev, next

    let v1 = new THREE.Vector3().subVectors(
      point1.position,
      cornerPoint.position
    );
    let v2 = new THREE.Vector3().subVectors(
      point2.position,
      cornerPoint.position
    );

    // avoid the error printed by threejs if denominator is 0
    const denominator = Math.sqrt(v1.lengthSq() * v2.lengthSq());
    if (denominator === 0) {
      return 0;
    } else {
      return v1.angleTo(v2);
    }
  }

  createSphereMaterial() {
    let sphereMaterial = new THREE.MeshLambertMaterial({
      //shading: THREE.SmoothShading,
      color: this.color,
      depthTest: false,
      depthWrite: false,
    });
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

    for (let i = 0; i <= lastIndex; i++) {
      let index = i;
      let nextIndex = i + 1 > lastIndex ? 0 : i + 1;
      let previousIndex = i === 0 ? lastIndex : i - 1;

      let point = this.points[index];
      let nextPoint = this.points[nextIndex];
      let previousPoint = this.points[previousIndex];

      let sphere = this.spheres[index];
      sphere.visible = true;

      // spheres
      sphere.position.copy(point.position);
      // sphere.material.color = this.color;

      if (i < lastIndex) {
        const axisPerp = new THREE.Vector3();
        const axisAlign = new THREE.Vector3()
          .add(nextPoint.position.clone())
          .sub(point.position.clone())
          .normalize();
        const axisY = new THREE.Vector3(0, 1, 0);
        axisPerp.crossVectors(axisY, axisAlign).normalize();

        // edges
        {
          let edge = this.edges[index];
          this.updateEdge(point, nextPoint, edge);

          edge.visible = index < lastIndex;
          if (i === lastIndex - 1) {
            edge.visible = !window.event.shiftKey;
          }
          if (this.skipEdges.includes(i)) {
            edge.visible = false;
          }
        }

        //angle support line from north
        {
          let angleEdge = this.angleEdges[index];

          angleEdge.material.color = this.angleLineColor;

          angleEdge.position.copy(point.position);

          const anglePoints = [];
          anglePoints.push(new THREE.Vector3(0, 0, 0));
          anglePoints.push(new THREE.Vector3(0, 0, -5));

          angleEdge.geometry.setFromPoints(anglePoints);
          angleEdge.geometry.verticesNeedUpdate = true;
          angleEdge.geometry.computeBoundingSphere();
          angleEdge.computeLineDistances();
          angleEdge.visible = index < lastIndex;

          if (i === lastIndex - 1) {
            angleEdge.visible = !window.event.shiftKey;
          }
          if (this.skipEdges.includes(i)) {
            angleEdge.visible = false;
          }
        }
        //angle arcs
        {
          let angleArc = this.angleArcs[index];
          angleArc.position.copy(point.position);

          let geometry = new THREE.CircleGeometry(
            2,
            328,
            -Math.PI / 2,
            this.getAngleFromNorth(point, nextPoint)
          );
          angleArc.geometry = geometry;

          angleArc.geometry.verticesNeedUpdate = true;
          angleArc.geometry.computeBoundingSphere();

          angleArc.visible = index < lastIndex;
          if (i === lastIndex - 1) {
            angleArc.visible = !window.event.shiftKey;
          }
          if (this.skipEdges.includes(i)) {
            angleArc.visible = false;
          }
        }

        // edge labels
        {
          let edgeLabel = this.edgeLabels[i];

          let center = new THREE.Vector3().add(point.position);
          center.add(nextPoint.position);
          center = center.multiplyScalar(0.5);
          let distance = point.position.distanceTo(nextPoint.position);

          edgeLabel.position.copy(center);

          let suffix = this.unit;
          let txtLength = distance;
          let quaterInchString;

          let quaterNumber8 = Math.round((((txtLength % 1) * 12) % 1) * 8);
          let inchNumber = Math.floor((txtLength % 1) * 12);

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

          if (suffix === "ft") {
            edgeLabel.setText(
              `${Math.floor(txtLength)}' ${inchNumber}${quaterInchString}"`
            );
          } else {
            edgeLabel.setText(
              `${inchNumber + Math.floor(txtLength) * 12}${quaterInchString}"`
            );
          }

          edgeLabel.visible =
            this.showDistances &&
            index < lastIndex &&
            this.points.length >= 2 &&
            distance > 0;

          if (i === lastIndex - 1) {
            edgeLabel.visible = !window.event.shiftKey;
          }
          if (this.skipEdges.includes(i)) {
            edgeLabel.visible = false;
          }

          if (i < lastIndex - 1 && !this.skipEdges.includes(i))
            this.sidesLength.push(txtLength);
          this.sidesLengthSupport.push(txtLength);
        }

        //edge number labels
        {
          let edgeNumberLabel = this.edgeNumberLabels[i];

          let center = new THREE.Vector3().add(point.position);
          center.add(nextPoint.position);
          center = center.multiplyScalar(0.5);

          edgeNumberLabel.position.copy(center);
          edgeNumberLabel.translateOnAxis(axisPerp, 5);
          let offsetEdgeNumber = this.skipEdges.reduce((a, b) => {
            return b < i ? a + 1 : a;
          }, 0);
          edgeNumberLabel.setText(`${i + 1 - offsetEdgeNumber}`);
          edgeNumberLabel.visible =
            this.showEdgeNumbers &&
            index < lastIndex &&
            this.points.length >= 2;

          if (i === lastIndex - 1) {
            edgeNumberLabel.visible = !window.event.shiftKey;
          }
          if (this.skipEdges.includes(i)) {
            edgeNumberLabel.visible = false;
          }
        }

        // angle labels
        {
          let angleLabel = this.angleLabels[i];
          let angle = this.getAngleFromNorth(point, nextPoint);

          let dir = nextPoint.position.clone().sub(previousPoint.position);
          dir.multiplyScalar(0.5);
          dir = previousPoint.position
            .clone()
            .add(dir)
            .sub(point.position)
            .normalize();

          let dist = Math.min(
            point.position.distanceTo(previousPoint.position),
            point.position.distanceTo(nextPoint.position)
          );
          dist = dist / 9;

          let labelPos = point.position.clone().add(dir.multiplyScalar(dist));
          angleLabel.position.copy(labelPos);

          let msg = (angle * (180.0 / Math.PI)).toFixed(1) + "°";
          angleLabel.setText(msg);

          angleLabel.visible =
            this.showAngles &&
            index < lastIndex &&
            this.points.length >= 3 &&
            angle > 0;
          if (i === lastIndex - 1) {
            angleLabel.visible = !window.event.shiftKey;
          }
          if (this.skipEdges.includes(i)) {
            angleLabel.visible = false;
          }
        }
      }
    }
  }

  createPointsFromCurrentAndNextPoint(point, nextPoint) {
    const points = [];
    points.push(new THREE.Vector3(0, 0, 0));
    points.push(nextPoint.position.clone().sub(point.position));
    return points;
  }

  createEdge(point, nextPoint, lineColor = 0xff0000, lineWidth = 2) {
    const lineGeometry = new THREE.BufferGeometry();
    const lineMaterial = new THREE.LineBasicMaterial({
      color: lineColor,
      linewidth: lineWidth,
    });
    const edge = new THREE.Line(lineGeometry, lineMaterial);
    this.updateEdge(point, nextPoint, edge);
    return edge;
  }

  updateEdge(point, nextPoint, edge) {
    const points = this.createPointsFromCurrentAndNextPoint(point, nextPoint);
    edge.position.copy(point.position);
    edge.geometry.setFromPoints(points);
    edge.geometry.verticesNeedUpdate = true;
    edge.geometry.computeBoundingSphere();
    edge.computeLineDistances();
  }

  updateFinalDrawing(distanceFromGP) {
    if (this.points.length === 0) {
      return;
    } else if (this.points.length === 1) {
      return;
    }
    // console.log(this.points, this.skipEdges, this.unit)
    this.sidesLengthforQuote = [];
    let lastIndex = this.points.length - 1;
    this.drawing.visible = true;
    this.drawing.children.forEach((child) => this.drawing.remove(child));

    const edges = [];
    const dimensionLines = [];
    const cornerAngles = {};
    const arrows = [];

    for (let i = 0; i <= lastIndex; i++) {
      let index = i;
      let nextIndex = i + 1 > lastIndex ? 0 : i + 1;
      let previousIndex = i === 0 ? lastIndex : i - 1;

      let point = this.points[index];
      let nextPoint = this.points[nextIndex];
      let previousPoint = this.points[previousIndex];

      if (i < lastIndex) {
        const axisPerp = new THREE.Vector3();
        const axisAlign = new THREE.Vector3()
          .add(nextPoint.position.clone())
          .sub(point.position.clone())
          .normalize();
        const axisY = new THREE.Vector3(0, 1, 0);
        axisPerp.crossVectors(axisY, axisAlign).normalize();
        const object1 = new THREE.Object3D();
        const object2 = new THREE.Object3D();

        //floor edge
        {
          // const points = [];
          // points.push(new THREE.Vector3(0, 0, 0));
          // points.push(nextPoint.position.clone().sub(point.position));

          // const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);

          // lineGeometry.verticesNeedUpdate = true;
          // lineGeometry.computeBoundingSphere();
          // const lineMaterial = new THREE.LineBasicMaterial({
          //   color: 0x000000,
          //   linewidth: 10,
          // });
          // const edge = new THREE.Line(lineGeometry, lineMaterial);

          // edge.position.copy(point.position);
          // edge.computeLineDistances();
          const edge = this.createEdge(point, nextPoint, 0x000000, 10);

          this.drawing.add(edge);
          edges.push(edge);
          // if(this.skipEdges.includes(i)) {edge.visible = false}
          edge.visible = !this.skipEdges.includes(i);
        }

        //dimensionLine
        //create dimension Lines
        {
          object1.position.copy(point.position.clone());
          object1.translateOnAxis(axisPerp, distanceFromGP >= 0 ? -1.5 : 1.5);
          object2.position.copy(nextPoint.position.clone());
          object2.translateOnAxis(axisPerp, distanceFromGP >= 0 ? -1.5 : 1.5);

          const point1 = new THREE.Vector3(0, 0, 0);
          point1.copy(object1.position);

          const point2 = new THREE.Vector3(0, 0, 0);
          point2.copy(object2.position);

          const lineGeometry1 = new THREE.BufferGeometry().setFromPoints([
            point1,
            point2,
          ]);
          const lineGeometry2 = new THREE.BufferGeometry().setFromPoints([
            point.position,
            point1,
          ]);
          const lineGeometry3 = new THREE.BufferGeometry().setFromPoints([
            nextPoint.position,
            point2,
          ]);

          const lineMaterial = new THREE.LineDashedMaterial({
            color: 0x0000ff,
            linewidth: 10,
            dashSize: 0.3,
            gapSize: 0.1,
          });

          const dimensionLine = new THREE.Line(lineGeometry1, lineMaterial);
          const dimensionSupportLine1 = new THREE.Line(
            lineGeometry2,
            lineMaterial
          );
          const dimensionSupportLine2 = new THREE.Line(
            lineGeometry3,
            lineMaterial
          );
          dimensionLine.computeLineDistances();
          dimensionSupportLine1.computeLineDistances();
          dimensionSupportLine2.computeLineDistances();

          this.drawing.add(
            dimensionLine,
            dimensionSupportLine1,
            dimensionSupportLine2
          );

          dimensionLine.visible = !this.skipEdges.includes(i);
          dimensionSupportLine1.visible = !this.skipEdges.includes(i);
          dimensionSupportLine2.visible = !this.skipEdges.includes(i);
          dimensionLines.push(
            dimensionLine,
            dimensionSupportLine1,
            dimensionSupportLine2
          );
          let distance = point1.distanceTo(point2);
          //arrows for spigot direction
          const isSpigotInverted =
            index === 0 || this.skipEdges.includes(index - 1);
          const arrow = isSpigotInverted
            ? new THREE.ArrowHelper(
                point1.clone().sub(point2.clone()),
                point2,
                distance,
                0x0000ff,
                2,
                0.5
              )
            : new THREE.ArrowHelper(
                point2.clone().sub(point1.clone()),
                point1,
                distance,
                0x0000ff,
                2,
                0.5
              );
          arrow.visible = !this.skipEdges.includes(i);
          // arrow.children[0].scale.set(distance, distance, distance);
          dimensionLine.add(arrow);
          arrows.push(arrow);

          // dimension labels in ft and in
          {
            //label in ft
            let edgeLabel = new TextSprite();
            edgeLabel.setBorderColor({ r: 255, g: 255, b: 255, a: 0.1 });
            edgeLabel.setBackgroundColor({ r: 255, g: 255, b: 255, a: 0.2 });
            edgeLabel.scale.set(4, 4, 4);
            edgeLabel.material.depthTest = false;
            edgeLabel.fontsize = 30;
            let edgeLabel2 = new TextSprite();
            edgeLabel2.setBorderColor({ r: 0, g: 0, b: 0, a: 0.1 });
            edgeLabel2.setTextColor({ r: 255, g: 255, b: 255, a: 1 });
            edgeLabel2.setBackgroundColor({ r: 255, g: 255, b: 255, a: 0.2 });
            edgeLabel2.scale.set(4, 4, 4);
            edgeLabel2.material.depthTest = false;
            edgeLabel2.fontsize = 30;

            let center = new THREE.Vector3().add(point1);
            center.add(point2);
            center = center.multiplyScalar(0.5);

            //
            let txtLength = distance;
            let quaterInchString;

            let quaterNumber8 = Math.round((((txtLength % 1) * 12) % 1) * 8);
            let inchNumber = Math.floor((txtLength % 1) * 12);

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
            let suffix = this.unit;
            //label in in
            edgeLabel.position.copy(center.clone());
            edgeLabel.setText(
              `${Math.floor(txtLength) * 12 + inchNumber}${quaterInchString}"`
            );

            // edgeLabel.setText(`${Math.floor(txtLength)}' ${inchNumber}${quaterInchString}"`)
            this.drawing.add(edgeLabel);
            edgeLabel.visible = !this.skipEdges.includes(i);

            // label in ft

            let objectSupportforInLabel = new THREE.Object3D();
            objectSupportforInLabel.position.copy(center.clone());
            objectSupportforInLabel.translateOnAxis(axisPerp, -8);

            edgeLabel2.position.copy(objectSupportforInLabel.position.clone());
            edgeLabel2.setText(
              `${Math.floor(txtLength)}' ${inchNumber}${quaterInchString}"`
            );
            // edgeLabel2.setText(`${Math.floor(txtLength) * 12 + inchNumber}${quaterInchString}"`)
            // this.drawing.add(edgeLabel2);
            edgeLabel2.visible = !this.skipEdges.includes(i);
          }
        }

        //create edge number labels
        {
          object1.position.copy(point.position.clone());
          object1.translateOnAxis(axisPerp, 5);
          object2.position.copy(nextPoint.position.clone());
          object2.translateOnAxis(axisPerp, 5);

          const point1 = new THREE.Vector3(0, 0, 0);
          point1.copy(object1.position);

          const point2 = new THREE.Vector3(0, 0, 0);
          point2.copy(object2.position);

          let edgeLabel = new TextSprite();
          edgeLabel.setBorderColor({ r: 6, g: 182, b: 212, a: 1 });
          edgeLabel.setBackgroundColor({ r: 0, g: 0, b: 0, a: 0 });
          edgeLabel.setTextColor({ r: 50, g: 50, b: 50, a: 1 });
          edgeLabel.setBorderThickness(3);
          edgeLabel.scale.set(3, 3, 3);
          edgeLabel.material.depthTest = false;
          edgeLabel.fontsize = 48;

          let center = new THREE.Vector3().add(point1);
          center.add(point2);
          center = center.multiplyScalar(0.5);

          edgeLabel.position.copy(center);

          let offsetEdgeNumber = this.skipEdges.reduce((a, b) => {
            return b < i ? a + 1 : a;
          }, 0);
          edgeLabel.setText(`${index + 1 - offsetEdgeNumber}`);
          this.drawing.add(edgeLabel);
          edgeLabel.visible = !this.skipEdges.includes(i);
        }

        //finding corner angles details
        {
          const nextVector = new THREE.Vector3().subVectors(
            nextPoint.position,
            point.position
          );
          const previousVector = new THREE.Vector3().subVectors(
            previousPoint.position,
            point.position
          );

          //angle diff is inside or outside corner angle
          const angleDiff = nextVector.angleTo(previousVector);

          //this vector eventually helps us find if the corner is inside or outside
          const previousVectorfromNextVector = nextVector
            .clone()
            .applyAxisAngle(new THREE.Vector3(0, 1, 0), angleDiff);
          //this tells us if the corner is inside or outside
          const alignedAngle =
            (previousVectorfromNextVector.angleTo(previousVector) * 180) /
            Math.PI;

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
          //first this.skipEdges.includes(index) is to take care of last point of edge before skipped point
          //second this.skipEdges.includes(index -1) is to take care of first point of edge after skipped point
          cornerAngles[index].start.angle =
            index === 0 ||
            this.skipEdges.includes(index) ||
            this.skipEdges.includes(index - 1)
              ? 0
              : Math.round((angleDiff * 180) / Math.PI / SNAP_ANGLE_DEGREE) *
                SNAP_ANGLE_DEGREE;

          cornerAngles[index].start.type =
            index === 0 ||
            this.skipEdges.includes(index) ||
            this.skipEdges.includes(index - 1)
              ? "none"
              : alignedAngle === 0
              ? "inside"
              : "outside";

          cornerAngles[prevIndex].end = cornerAngles[index].start;
        }
      }

      //make previous drawings made with update() invisible
      if (i < lastIndex) {
        //original sphere invisible
        let sphere = this.spheres[index];
        sphere.visible = false;
        // edges
        let edge = this.edges[index];
        edge.visible = false;
        //angle support line from north
        let angleEdge = this.angleEdges[index];
        angleEdge.visible = false;
        //angle arcs
        let angleArc = this.angleArcs[index];
        angleArc.visible = false;
        // edge labels
        let edgeLabel = this.edgeLabels[i];
        edgeLabel.visible = false;
        //edge number labels
        let edgeNumberLabel = this.edgeNumberLabels[i];
        edgeNumberLabel.visible = false;
        // angle labels
        let angleLabel = this.angleLabels[i];
        angleLabel.visible = false;
      }
    }

    // creating updated glass panels and angles arc
    for (let i = 0; i <= lastIndex; i++) {
      let index = i;
      let nextIndex = i + 1 > lastIndex ? 0 : i + 1;
      let previousIndex = i === 0 ? lastIndex : i - 1;

      let point = this.points[index];
      let nextPoint = this.points[nextIndex];
      let previousPoint = this.points[previousIndex];

      const isSpigotInverted =
        index === 0 || this.skipEdges.includes(index - 1);
      //when we calculated inverted spigot positions?
      // if index = 0 and if this.skipEdges.includes(index -1)

      if (i < lastIndex) {
        const axisPerp = new THREE.Vector3();
        const axisAlign = new THREE.Vector3()
          .add(nextPoint.position.clone())
          .sub(point.position.clone())
          .normalize();
        const axisY = new THREE.Vector3(0, 1, 0);
        axisPerp.crossVectors(axisY, axisAlign).normalize();

        //create glass panels
        {
          const sideLength = point.position.distanceTo(nextPoint.position); //always in ft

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
              const panelMaterial = new THREE.MeshBasicMaterial({
                color: index % 2 === 0 ? 0xaddef0 : 0xaddefe,
                transparent: true,
                opacity: 0.8,
              });
              panel.geometry = panelGeometry;
              panel.material = panelMaterial;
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
                distanceFromGP !== 0
                  ? ((PANEL_HEIGHT / 2) * distanceFromGP) /
                      Math.abs(distanceFromGP) +
                      distanceFromGP / 12
                  : PANEL_HEIGHT / 2
              );

              this.drawing.add(panel);

              panel.visible = !this.skipEdges.includes(index);
            }

            //panel label
            {
              var panelLabel = new TextSprite();
              panelLabel.setBorderColor({ r: 255, g: 255, b: 255, a: 0.01 });
              panelLabel.setBackgroundColor({
                r: 255,
                g: 255,
                b: 255,
                a: 0.02,
              });
              panelLabel.scale.set(4, 4, 4);
              panelLabel.material.depthTest = false;
              panelLabel.fontsize = 24;
              panelLabel.setText(`${panelPos.width * 12}"`);
              panel.add(panelLabel);
            }

            //create spigot edges
            {
              const spigotFirstGeometry = new THREE.BoxGeometry(
                0.05,
                0.000001,
                SPIGOT_LENGTH
              );
              const spigotMaterial = new THREE.MeshBasicMaterial({
                color: 0x000000,
                transparent: true,
                opacity: 0.6,
              });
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
              const spigotLabelFirst = new TextSprite();
              const spigotLabelSecond = new TextSprite();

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

              {
                spigotLabelFirst.setBorderColor({
                  r: 255,
                  g: 255,
                  b: 255,
                  a: 0,
                });
                spigotLabelFirst.setBackgroundColor({
                  r: 255,
                  g: 255,
                  b: 255,
                  a: 0.02,
                });
                spigotLabelFirst.setTextColor({ r: 255, g: 0, b: 0, a: 1 });
                spigotLabelFirst.scale.set(3.5, 3.5, 3.5);
                spigotLabelFirst.material.depthTest = false;
                spigotLabelFirst.fontsize = 10;
                spigotLabelFirst.translateZ(-0.5);
                spigotMeshFirst.add(spigotLabelFirst);

                spigotLabelSecond.setBorderColor({
                  r: 255,
                  g: 255,
                  b: 255,
                  a: 0.01,
                });
                spigotLabelSecond.setBackgroundColor({
                  r: 255,
                  g: 255,
                  b: 255,
                  a: 0.02,
                });
                // spigotLabelSecond.setTextColor({ r: 50, g: 50, b: 50, a: 1 })
                spigotLabelSecond.setTextColor({ r: 255, g: 0, b: 0, a: 1 });
                spigotLabelSecond.scale.set(3.5, 3.5, 3.5);
                spigotLabelSecond.material.depthTest = false;
                spigotLabelSecond.fontsize = 10;
                spigotLabelSecond.translateZ(-0.5);
                spigotMeshSecond.add(spigotLabelSecond);
              }
            }
          }
        }

        //create angle arcs
        if (index > 0) {
          const cornerAnglesInfo = cornerAngles[i].start;

          const northAngleNext = this.getAngleFromNorth(point, nextPoint);
          const northAnglePrevious = this.getAngleFromNorth(
            point,
            previousPoint
          );
          const angleDiffInside = northAnglePrevious - northAngleNext;

          const arcGeometry = new THREE.TorusGeometry(
            5,
            0.025,
            12,
            100,
            this.getAngleBetweenLines(point, previousPoint, nextPoint)
          );
          const arcMaterial = new THREE.MeshBasicMaterial({
            color: this.angleLineColor,
            linewidth: 2,
          });
          const angleArc = new THREE.Mesh(arcGeometry, arcMaterial);

          angleArc.rotation.x = Math.PI / 2;
          if (cornerAnglesInfo.type === "outside") {
            angleArc.rotation.z = northAngleNext - Math.PI / 2;
          } else {
            angleArc.rotation.z = northAnglePrevious - Math.PI / 2;
          }

          angleArc.position.copy(point.position);

          angleArc.geometry.verticesNeedUpdate = true;
          angleArc.geometry.computeBoundingSphere();

          // this.drawing.add(angleArc);

          //angle label
          {
            let edgeNextAlignment = new THREE.Vector3()
              .add(nextPoint.position.clone())
              .sub(point.position.clone())
              .normalize();
            let edgePreviousAlignment = new THREE.Vector3()
              .add(previousPoint.position.clone())
              .sub(point.position.clone())
              .normalize();
            let angleCenterAlignment = new THREE.Vector3()
              .add(edgeNextAlignment)
              .add(edgePreviousAlignment)
              .normalize();

            //angle label
            var angleLabel = new TextSprite();
            angleLabel.setBorderColor({ r: 255, g: 255, b: 255, a: 0.01 });
            angleLabel.setBackgroundColor({ r: 255, g: 255, b: 255, a: 0.02 });
            angleLabel.setTextColor({ r: 255, g: 248, b: 220, a: 1 });
            angleLabel.scale.set(10, 10, 10);
            angleLabel.material.depthTest = false;
            angleLabel.fontsize = 12;
            angleLabel.setText(
              `( ${cornerAnglesInfo.type} ${cornerAnglesInfo.angle}° )`
            );
            angleLabel.position.copy(point.position.clone());
            angleLabel.translateOnAxis(angleCenterAlignment, -5);
            // this.drawing.add(angleLabel);
          }
        }
      }
    }
  }

  getPointInBetweenByPerc(pointA, pointB, percentage) {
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
      const newPoint = this.getNewPoint(point, length, angle);
      points.push(newPoint);
    }
    this.points = points;
    this.update();
  }

  getNewPoint(point, length, angle) {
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

  getOffestForPanel() {
    //when outside corner
    /*
    when it is outside corner thwn we need 2in extra gap on that corner
    when it is inside corner then we can give extra 1.25in + 1 to the panel length 
    */
  }
}
