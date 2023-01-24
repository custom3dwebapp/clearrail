import * as THREE from "three";
import { TextSprite } from "./TextSprite.js";
export class Measure extends THREE.Object3D {
  constructior() {
    // super();
    // this.init(scene);
  }

  init(scene, unit ="ft") {
    this.name = "measure";
    this.sphereGeometry = new THREE.SphereGeometry(0.3, 10, 10);
    this.color = new THREE.Color(0xff0000);
    this.angleLineColor = new THREE.Color(0x06b6d4);

    this.spheres = [];
    this.edges = [];
    this.sidesLength = [];
    this.northAngles = [];

    this.angleEdges = [];
    this.angleArcs = [];

    this.edgeLabels = [];
    this.points = [];
    this.angleLabels = [];
    this.scene = scene;

    this.unit = unit;

    this.scene.add(this);
  }

  updateUnit(isUnitFt) {
    this.unit = isUnitFt ? "ft" : "in";
    console.log('updateinitial unit worked', this.unit)
    this.update();
  }

  

  addMarker(point) {
    if (point.x != null) {
      point = { position: point };
    } else if (point instanceof Array) {
      point = { position: new THREE.Vector3(...point) };
    }
    this.points.push(point);

    {// sphere
      let sphere = new THREE.Mesh(
        this.sphereGeometry,
        this.createSphereMaterial()
      );
      sphere.name = "sphere";
      // sphere.visible = false;
      this.add(sphere);
      this.spheres.push(sphere);
    }

    //edge{} and angle edge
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
      // edge.visible = true;
      edge.name = "edge";

      const angleEdge = new THREE.Line(
        lineGeometry.clone(),
        lineMaterial.clone()
      );
      // angleEdge.visible = true;
      angleEdge.name = "angleEdge";

      this.add(edge);
      this.edges.push(edge);

      this.add(angleEdge);
      this.angleEdges.push(angleEdge);
    }

    {
      // angle arcs
      const arcGeometry = new THREE.CircleGeometry(
        0,
        328,
        0,
        0
      );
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
      // edge labels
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


    this.updateSidesLength();
    this.updateNorthAngles();
  }

  updateSidesLength(){
    this.sidesLength = [];
    for (let i = 0; i < this.edgeLabels.length; i++) {
      const edgeLabel = this.edgeLabels[i].text;
      if(edgeLabel !== undefined){
        this.sidesLength.push(parseFloat(edgeLabel.split(" ")[0]));
      }
    }
  }

  updateNorthAngles() {
    this.northAngles = [];
    for (let i = 0; i < this.angleLabels.length; i++) {
      const angleLabel = this.angleLabels[i].text;
      if(angleLabel !== undefined){
        this.northAngles.push(parseFloat(angleLabel.split(" ")[0]));
      }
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

    this.remove(this.angleEdges[edgeIndex]);
    this.angleEdges.splice(edgeIndex, 1);

    this.remove(this.edgeLabels[edgeIndex]);
    this.edgeLabels.splice(edgeIndex, 1);

    this.remove(this.angleArcs[edgeIndex]);
    this.angleArcs.splice(edgeIndex, 1);

    this.remove(this.angleLabels[index]);
    this.angleLabels.splice(index, 1);

    this.remove(this.angleLabels[index-1]);
    this.angleLabels.splice(index-1, 1);
    


    this.update();
  }

  getAngleBetweenLines(cornerPoint, point2) {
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
    let lastIndex = this.points.length - 1;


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
      sphere.material.color = this.color;

      if(i < lastIndex){

      // edges
      {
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
        angleEdge.visible = index < lastIndex || this.closed;
      }
      //angle arcs
      {
        let angleArc = this.angleArcs[index];
        angleArc.position.copy(point.position);

        let geometry = new THREE.CircleGeometry(
          2,
          328,
          -Math.PI / 2,
          this.getAngleBetweenLines(point, nextPoint)
        );
        angleArc.geometry = geometry;

        angleArc.geometry.verticesNeedUpdate = true;
        angleArc.geometry.computeBoundingSphere();

        angleArc.visible = index < lastIndex || this.closed;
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
        if(suffix === "ft"){

        } if(suffix === "in"){
          distance = distance * 12;
        }

        let txtLength = distance.toFixed(1);
        
        edgeLabel.setText(`${txtLength} ${suffix}`);
        edgeLabel.visible =
          this.showDistances &&
          (index < lastIndex || this.closed) &&
          this.points.length >= 2 &&
          distance > 0;
      }

        // angle labels
      {
        let angleLabel = this.angleLabels[i];
        let angle = this.getAngleBetweenLines(point, nextPoint);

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

        let msg = (angle * (180.0 / Math.PI)).toFixed(0) + "°";
        angleLabel.setText(msg);

        angleLabel.visible =
          this.showAngles &&
          (index < lastIndex || this.closed) &&
          this.points.length >= 3 &&
          angle > 0;
      }
    }
    }


  }

  updateEdgeLabels(sidesLength, northAngles){
    this.updateLabels(sidesLength, northAngles)
  }

  updateAngleLabels(sidesLength, northAngles){
    this.updateLabels(sidesLength, northAngles)
  }

  updateLabels(sidesLength, northAngles){
    const points = [];
    points.push(this.points[0]);
    for(let i = 0; i < sidesLength.length; i++) {
      const point = points[points.length - 1];
      const length = sidesLength[i];
      const angle = northAngles[i];
      const newPoint = this.getNewPoint(point, length, angle);
      points.push(newPoint);
    }
    this.points = points;
    this.update();
  }

  getNewPoint(point, length, angle){
    const newPoint = new THREE.Object3D();
    newPoint.position.set(point.position.x, point.position.y, point.position.z);

    const newAxis = new THREE.Vector3(0,0,-1);
    const quaternion = new THREE.Quaternion();
    quaternion.setFromAxisAngle(new THREE.Vector3(0, -1, 0), (angle)/180*Math.PI);
    newAxis.applyQuaternion(quaternion);

    newPoint.translateOnAxis(newAxis, length);

    return newPoint;
  }

}
