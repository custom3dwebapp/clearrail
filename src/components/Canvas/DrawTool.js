import * as THREE from "three";
import { TextSprite } from "./TextSprite.js";
export class Measure extends THREE.Object3D {
  constructior() {
    // super();
    this.init();
  }

  init(scene) {
    this.sphereGeometry = new THREE.SphereGeometry(0.3, 10, 10);
    this.color = new THREE.Color(0xff0000);

    this.spheres = [];
    this.edges = [];
    this.edgeLabels = [];
    this.points = [];
    this.angleLabels = [];
    this.scene = scene;

    this.scene.add(this);
  }

  addMarker(point) {
    if (point.x != null) {
      point = { position: point };
    } else if (point instanceof Array) {
      point = { position: new THREE.Vector3(...point) };
    }
    this.points.push(point);

    // sphere
    let sphere = new THREE.Mesh(
      this.sphereGeometry,
      this.createSphereMaterial()
    );
    this.add(sphere);
    this.spheres.push(sphere);

    //edge{}
    {
      const points = [];
      points.push(new THREE.Vector3(0, 0, 0));
      points.push(new THREE.Vector3(0, 0, 0));

      const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
      const lineMaterial = new THREE.LineBasicMaterial({
        color: 0xff0000,
        linewidth: 2,
      });
      const edge = new THREE.Line(lineGeometry, lineMaterial);
      this.edges.visible = true;
      this.add(edge);
      this.edges.push(edge);
    }

    //edge labels
     {
      // edge labels
      let edgeLabel = new TextSprite();
      edgeLabel.setBorderColor({ r: 0, g: 0, b: 0, a: 1.0 });
      edgeLabel.setBackgroundColor({ r: 0, g: 0, b: 0, a: 1.0 });
      edgeLabel.scale.set(8,8,8)
      edgeLabel.material.depthTest = false;
      edgeLabel.visible = true;
      edgeLabel.fontsize = 16;
      this.edgeLabels.push(edgeLabel);
      this.add(edgeLabel);
    }

    {
      // angle labels
      let angleLabel = new TextSprite();
      angleLabel.setBorderColor({ r: 0, g: 0, b: 0, a: 1.0 });
      angleLabel.setBackgroundColor({ r: 0, g: 0, b: 0, a: 1.0 });
      angleLabel.scale.set(8,8,8)
      angleLabel.fontsize = 16;
      angleLabel.material.depthTest = false;
      angleLabel.material.opacity = 1;
      angleLabel.visible = true;
      this.angleLabels.push(angleLabel);
      this.add(angleLabel);
    }



  }

  setPosition(index, position) {
    let point = this.points[index];
    point.position.copy(position);
    this.update();
  }

  removeMarker(index) {
    let point = this.points[index];
    this.points.splice(index, 1);

    let sphere = this.spheres[index];
    this.remove(sphere);
    this.spheres.splice(index, 1);

    // let edge = this.edges[index];
    // this.remove(edge);
    // this.edges.splice(index, 1);
    let edgeIndex = index === 0 ? 0 : index - 1;
    this.remove(this.edges[edgeIndex]);
    this.edges.splice(edgeIndex, 1);

    this.remove(this.edgeLabels[edgeIndex]);
    this.edgeLabels.splice(edgeIndex, 1);


    this.remove(this.angleLabels[index]);
    this.angleLabels.splice(index, 1);

    // let edgeLabel = this.edgeLabels[index];
    // this.remove(edgeLabel);
    // this.edgeLabels.splice(index, 1);

    this.update();
  }

  getAngleBetweenLines(cornerPoint, point1, point2) {//point, prev, next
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
      return angleFromx > Math.PI /2 ?   2* Math.PI - v1.angleTo(zNeg) : v1.angleTo(zNeg);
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
      return;
    }

    let lastIndex = this.points.length - 1;

    // let centroid = new THREE.Vector3();
    // for (let i = 0; i <= lastIndex; i++) {
    //   let point = this.points[i];
    //   centroid.add(point.position);
    // }
    // centroid.divideScalar(this.points.length);

    for (let i = 0; i < lastIndex; i++) {
      let index = i;
      let nextIndex = i + 1 > lastIndex ? 0 : i + 1;
      let previousIndex = i === 0 ? lastIndex : i - 1;

      let point = this.points[index];
      let nextPoint = this.points[nextIndex];
      let previousPoint = this.points[previousIndex];

      let sphere = this.spheres[index];

      // spheres
      sphere.position.copy(point.position);
      sphere.material.color = this.color;

      {
        // edges
        let edge = this.edges[index];

        edge.material.color = this.color;

        edge.position.copy(point.position);
        

        const points = [];
        points.push(new THREE.Vector3(0, 0, 0));
        points.push(nextPoint.position.clone().sub(point.position));

        edge.geometry.setFromPoints(points);

        edge.geometry.verticesNeedUpdate = true;
        edge.geometry.computeBoundingSphere();
        edge.computeLineDistances();
        edge.visible = index < lastIndex || this.closed;

        //     if (!this.showEdges) {
        //       edge.visible = false;
        //     }
      }

        {
          // edge labels
          let edgeLabel = this.edgeLabels[i];

          let center = new THREE.Vector3().add(point.position);
          center.add(nextPoint.position);
          center = center.multiplyScalar(0.5);
          let distance = point.position.distanceTo(nextPoint.position);

          edgeLabel.position.copy(center);

          let suffix = "";
          if (this.lengthUnit != null && this.lengthUnitDisplay != null) {
            distance =
              (distance / this.lengthUnit.unitspermeter) *
              this.lengthUnitDisplay.unitspermeter; //convert to meters then to the display unit
            suffix = this.lengthUnitDisplay.code;
          }

          let txtLength = distance.toFixed(2);
          edgeLabel.setText(`${txtLength} ${suffix}`);
          edgeLabel.visible =
            this.showDistances &&
            (index < lastIndex || this.closed) &&
            this.points.length >= 2 &&
            distance > 0;
        }

        {
          // angle labels
          let angleLabel = this.angleLabels[i];
          let angle = this.getAngleBetweenLines(point, previousPoint, nextPoint);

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

          let msg = (angle * (180.0 / Math.PI)).toFixed(1);
          angleLabel.setText(msg);

          angleLabel.visible =
            this.showAngles &&
            (index < lastIndex || this.closed) &&
            this.points.length >= 3 &&
            angle > 0;
        }
      // }
    }

    // {
    //   // update height stuff
    //   let heightEdge = this.heightEdge;
    //   heightEdge.visible = this.showHeight;
    //   this.heightLabel.visible = this.showHeight;

    //   if (this.showHeight) {
    //     let sorted = this.points
    //       .slice()
    //       .sort((a, b) => a.position.z - b.position.z);
    //     let lowPoint = sorted[0].position.clone();
    //     let highPoint = sorted[sorted.length - 1].position.clone();
    //     let min = lowPoint.z;
    //     let max = highPoint.z;
    //     let height = max - min;

    //     let start = new THREE.Vector3(highPoint.x, highPoint.y, min);
    //     let end = new THREE.Vector3(highPoint.x, highPoint.y, max);

    //     heightEdge.position.copy(lowPoint);

    //     heightEdge.geometry.setPositions([
    //       0,
    //       0,
    //       0,
    //       ...start.clone().sub(lowPoint).toArray(),
    //       ...start.clone().sub(lowPoint).toArray(),
    //       ...end.clone().sub(lowPoint).toArray(),
    //     ]);

    //     heightEdge.geometry.verticesNeedUpdate = true;
    //     // heightEdge.geometry.computeLineDistances();
    //     // heightEdge.geometry.lineDistancesNeedUpdate = true;
    //     heightEdge.geometry.computeBoundingSphere();
    //     heightEdge.computeLineDistances();

    //     // heightEdge.material.dashSize = height / 40;
    //     // heightEdge.material.gapSize = height / 40;

    //     let heightLabelPosition = start.clone().add(end).multiplyScalar(0.5);
    //     this.heightLabel.position.copy(heightLabelPosition);

    //     let suffix = "";
    //     if (this.lengthUnit != null && this.lengthUnitDisplay != null) {
    //       height =
    //         (height / this.lengthUnit.unitspermeter) *
    //         this.lengthUnitDisplay.unitspermeter; //convert to meters then to the display unit
    //       suffix = this.lengthUnitDisplay.code;
    //     }

    //     let txtHeight = height.toFixed(2);

    //     let msg = `${txtHeight} ${suffix}`;
    //     this.heightLabel.setText(msg);
    //   }
    // }

    // {
    //   // update circle stuff
    //   const circleRadiusLabel = this.circleRadiusLabel;
    //   const circleRadiusLine = this.circleRadiusLine;
    //   const circleLine = this.circleLine;
    //   const circleCenter = this.circleCenter;

    //   const circleOkay = this.points.length === 3;

    //   circleRadiusLabel.visible = this.showCircle && circleOkay;
    //   circleRadiusLine.visible = this.showCircle && circleOkay;
    //   circleLine.visible = this.showCircle && circleOkay;
    //   circleCenter.visible = this.showCircle && circleOkay;

    //   if (this.showCircle && circleOkay) {
    //     const A = this.points[0].position;
    //     const B = this.points[1].position;
    //     const C = this.points[2].position;
    //     const AB = B.clone().sub(A);
    //     const AC = C.clone().sub(A);
    //     const N = AC.clone().cross(AB).normalize();

    //     // const center = Utils.computeCircleCenter(A, B, C);

    //     // const radius = center.distanceTo(A);

    //     // const scale = radius / 20;
    //     // circleCenter.position.copy(center);
    //     // circleCenter.scale.set(scale, scale, scale);

    //     // circleRadiusLine.geometry.setPositions([
    //     //   0,
    //     //   0,
    //     //   0,
    //     //   ...B.clone().sub(center).toArray(),
    //     // ]);

    //     // circleRadiusLine.geometry.verticesNeedUpdate = true;
    //     // circleRadiusLine.geometry.computeBoundingSphere();
    //     // circleRadiusLine.position.copy(center);
    //     // circleRadiusLine.computeLineDistances();

    //     // const target = center.clone().add(N);
    //     // circleLine.position.copy(center);
    //     // circleLine.scale.set(radius, radius, radius);
    //     // circleLine.lookAt(target);

    //     // circleRadiusLabel.visible = true;
    //     // circleRadiusLabel.position.copy(
    //     //   center.clone().add(B).multiplyScalar(0.5)
    //     // );
    //     // circleRadiusLabel.setText(`${radius.toFixed(3)}`);
    //   }
    // }

    // {
    //   // update area label
    //   this.areaLabel.position.copy(centroid);
    //   this.areaLabel.visible = this.showArea && this.points.length >= 3;
    //   let area = this.getArea();

    //   let suffix = "";
    //   if (this.lengthUnit != null && this.lengthUnitDisplay != null) {
    //     area =
    //       (area / Math.pow(this.lengthUnit.unitspermeter, 2)) *
    //       Math.pow(this.lengthUnitDisplay.unitspermeter, 2); //convert to square meters then to the square display unit
    //     suffix = this.lengthUnitDisplay.code;
    //   }

    //   let txtArea = area.toFixed(1);
    //   let msg = `${txtArea} ${suffix}\u00B2`;
    //   this.areaLabel.setText(msg);
    // }

    // this.updateAzimuth();
  }
}
