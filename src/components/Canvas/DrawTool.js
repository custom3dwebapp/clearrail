import * as THREE from "three";
import { TextSprite } from "./TextSprite.js";
import glassCalculator from "../../utils/glassCalculator";

const PANEL_HEIGHT = 42/12; //ft //42in or 36 in
//if the deck if less than 6' off the ground then customers can use 36" panels"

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
    //snap angles to nearest 45 degrees
    if(index>0){
      //snap angle
      let snapAngle = Math.PI/4;
      let previousPoint = this.points[index-1];
      let angle = this.getAngleFromNorth(previousPoint, point);
      let snappedAngle = Math.round(angle/snapAngle)*snapAngle;
      let axisAlongToMove = new THREE.Vector3(0, 0, -1);
      axisAlongToMove.applyAxisAngle(new THREE.Vector3(0, 1, 0), -snappedAngle);
      let radius = point.position.distanceTo(previousPoint.position); 
      let supportObject = new THREE.Object3D();
      supportObject.position.copy(previousPoint.position);
      supportObject.translateOnAxis(axisAlongToMove, radius);
      point.position.copy(supportObject.position);
      //snap position
    }
    //snap position to nearest ft
    if(index === 0){
      let newPosition = point.position.clone();
      newPosition.x = Math.round(newPosition.x);
      newPosition.y = Math.round(newPosition.y);
      newPosition.z = Math.round(newPosition.z);
      point.position.copy(newPosition);

    }

    this.update();
  }

  removeMarker(index) {
    let point = this.points[index];
    this.points.splice(index, 1);

    let sphere = this.spheres[index];
    this.remove(sphere);
    this.spheres.splice(index, 1);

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

  getAngleFromNorth(cornerPoint, point2) {//point, next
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

  getAngleBetweenLines(cornerPoint, point1, point2) {//point, prev, next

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
          this.getAngleFromNorth(point, nextPoint)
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

  updateFinalDrawing(distanceFromGP){
    if (this.points.length === 0) {
      return;
    } else if (this.points.length === 1) {
      return;
    }
    let lastIndex = this.points.length - 1;
    this.drawing.visible = true;
    this.drawing.children.forEach(child => this.drawing.remove(child));

    const edges = [];
    const dimensionLines = [];

    for (let i = 0; i <= lastIndex; i++) {
      let index = i;
      let nextIndex = i + 1 > lastIndex ? 0 : i + 1;
      let previousIndex = i === 0 ? lastIndex : i - 1;

      let point = this.points[index];
      let nextPoint = this.points[nextIndex];
      let previousPoint = this.points[previousIndex];

      //floor edge
      {
        const points = [];
        points.push(new THREE.Vector3(0, 0, 0));
        points.push(nextPoint.position.clone().sub(point.position));

        const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);

        lineGeometry.verticesNeedUpdate = true;
        lineGeometry.computeBoundingSphere();
        const lineMaterial = new THREE.LineBasicMaterial({
          color: 0x000000,
          linewidth: 10,
        });
        const edge = new THREE.Line(lineGeometry, lineMaterial);

        edge.position.copy(point.position);
        edge.computeLineDistances();
        this.drawing.add(edge);
        edges.push(edge);
      }
      if(i< lastIndex){

        const axisPerp = new THREE.Vector3();
        const axisAlign = new THREE.Vector3().add(nextPoint.position.clone()).sub(point.position.clone()).normalize();
        const axisY = new THREE.Vector3(0, 1, 0);
        axisPerp.crossVectors(axisY, axisAlign).normalize();
        const object1 = new THREE.Object3D();
        const object2 = new THREE.Object3D();

      //dimensionLine
        //create dimension Lines
       {
          object1.position.copy(point.position.clone());
          object1.translateOnAxis(axisPerp, distanceFromGP >=0 ? -1.5 : 1.5);
          object2.position.copy(nextPoint.position.clone());
          object2.translateOnAxis(axisPerp, distanceFromGP >=0 ? -1.5 : 1.5);

          const point1 = new THREE.Vector3(0, 0, 0);
          point1.copy(object1.position);

          const point2 = new THREE.Vector3(0, 0, 0);
          point2.copy(object2.position);


          const lineGeometry1 = new THREE.BufferGeometry().setFromPoints([point1, point2]);
          const lineGeometry2 = new THREE.BufferGeometry().setFromPoints([point.position, point1]);
          const lineGeometry3 = new THREE.BufferGeometry().setFromPoints([nextPoint.position, point2]);

          const lineMaterial = new THREE.LineDashedMaterial({
            color: 0x0000ff,
            linewidth: 10,
            dashSize: 0.3,
            gapSize: 0.1,
          });

          const dimensionLine = new THREE.Line(lineGeometry1, lineMaterial);
          const dimensionSupportLine1 = new THREE.Line(lineGeometry2, lineMaterial);
          const dimensionSupportLine2 = new THREE.Line(lineGeometry3, lineMaterial);
          dimensionLine.computeLineDistances();
          dimensionSupportLine1.computeLineDistances();
          dimensionSupportLine2.computeLineDistances();

          this.drawing.add(dimensionLine, dimensionSupportLine1, dimensionSupportLine2);
          dimensionLines.push(dimensionLine, dimensionSupportLine1, dimensionSupportLine2);

          
          // dimension labels
          {
            let edgeLabel = new TextSprite();
            edgeLabel.setBorderColor({ r: 255, g: 255, b: 255, a: 0.1 });
            edgeLabel.setBackgroundColor({ r: 255, g: 255, b: 255, a: 0.2 });
            edgeLabel.scale.set(8, 8, 8);
            edgeLabel.material.depthTest = false;
            edgeLabel.fontsize = 12;

            let center = new THREE.Vector3().add(point1);
            center.add(point2);
            center = center.multiplyScalar(0.5);
            let distance = point1.distanceTo(point2);

            edgeLabel.position.copy(center);
            
            edgeLabel.setText(`${parseInt(distance)}'${(distance%1*12).toFixed(0)}"`);
            this.drawing.add(edgeLabel);
          }
          
        }

        //create edge labels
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
          edgeLabel.setBorderColor({ r: 255, g: 0, b: 0, a: 1 });
          edgeLabel.setBackgroundColor({ r: 0, g: 0, b: 0, a: 0 });
          // edgeLabel.setTextColor({ r: 0, g: 0, b: 0, a: 1 })
          edgeLabel.setBorderThickness(3);
          edgeLabel.scale.set(8, 8, 8);
          edgeLabel.material.depthTest = false;
          edgeLabel.fontsize = 16;

          let center = new THREE.Vector3().add(point1);
          center.add(point2);
          center = center.multiplyScalar(0.5);

          edgeLabel.position.copy(center);
          
          edgeLabel.setText(`${index + 1 }`);
          this.drawing.add(edgeLabel);

        }

        //create glass panels
        {

          const sideLength = this.sidesLength[i];
          const panelPositions = this.calculatePanelPositions(sideLength);

          for(let i = 0 ; i < panelPositions.length ; i++){
            const panelPos = panelPositions[i];

            const panelGeometry = new THREE.BoxGeometry(panelPos.width, 0.000001, PANEL_HEIGHT);
            const panelMaterial = new THREE.MeshBasicMaterial({ color: 0xaddeec, transparent: true, opacity: 0.8 });

            const panel = new THREE.Mesh(panelGeometry, panelMaterial);
            //align the panel in edge's direction
            panel.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), axisAlign);
            //move to start point of edge
            panel.position.copy(point.position.clone());
            //move the panel along edge to closer position
            panel.translateOnAxis(new THREE.Vector3(1, 0, 0), panelPos.x);
            //move the panel's edge to near line's edge
            panel.translateOnAxis(new THREE.Vector3(0, 0, -1), distanceFromGP !== 0 ? (PANEL_HEIGHT / 2)*(distanceFromGP)/Math.abs(distanceFromGP) + distanceFromGP/12 : PANEL_HEIGHT / 2);
            // panel.position.y -= 0.05;

            this.drawing.add(panel);

            //panel label
            {
              var panelLabel = new TextSprite();
              panelLabel.setBorderColor({ r: 255, g: 255, b: 255, a: 0.01 });
              panelLabel.setBackgroundColor({ r: 255, g: 255, b: 255, a: 0.02 });
              panelLabel.scale.set(8, 8, 8);
              panelLabel.material.depthTest = false;
              panelLabel.fontsize = 12;
              panelLabel.setText(`${panelPos.width*12}"`);
              panel.add(panelLabel);
            }

          }

        }

        //create angle arcs
        if(index>0){
          const northAngleNext = this.getAngleFromNorth(point, nextPoint);
          const northAnglePrevious = this.getAngleFromNorth(point, previousPoint);
          const angleDiffInside = northAnglePrevious - northAngleNext;
          //angleDIffInside > Math.PI ? rotate angle Arc by northAngleNext - Math.PI/2 : rotate Angle Arc 2pi - (pi/2 - northAngleNext)

          const arcGeometry =new THREE.TorusGeometry(5, 0.025, 12, 100, this.getAngleBetweenLines(point, previousPoint, nextPoint))
          const arcMaterial = new THREE.MeshBasicMaterial({
            color: this.angleLineColor,
            linewidth: 2,
          });
          const angleArc = new THREE.Mesh(arcGeometry, arcMaterial);

          angleArc.rotation.x = Math.PI / 2;
          angleArc.rotation.z = angleDiffInside < Math.PI ? northAngleNext - Math.PI/2 :  northAnglePrevious - Math.PI/2//Math.PI / 2;
          angleArc.position.copy(point.position);

          angleArc.geometry.verticesNeedUpdate = true;
          angleArc.geometry.computeBoundingSphere();

          // this.drawing.add(angleArc);

        }

      }
      
      

      //make previous drawing invisible
      if(i < lastIndex){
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
        // angle labels
          let angleLabel = this.angleLabels[i];
          angleLabel.visible = false;
      }
    }

  }

  getPointInBetweenByPerc(pointA, pointB, percentage) {
    
    var dir = pointB.clone().sub(pointA);
    var len = dir.length();
    dir = dir.normalize().multiplyScalar(len*percentage);
    return pointA.clone().add(dir);     
  }

  calculatePanelPositions(sideLength){
    const sideLengthinInches = this.unit === "ft" ? sideLength * 12 : sideLength;
    const panelInfo = glassCalculator(sideLengthinInches);
    const smallPanelWidth = panelInfo[0];
    const largePanelWidth = panelInfo[0] + 2;
    const noOfSmallPanels = panelInfo[1];
    const noOfLargePanels = panelInfo[2];

    let xPos = smallPanelWidth/2; //the rectangle is centered need to move by width/2
    let xLabelPos = 0;
    const panelPositions = [];
    for (let i = 0 ; i < noOfSmallPanels ; i++){
      xPos += 1;
      xLabelPos += 1 + smallPanelWidth/2;
      const smallPanelInfo = {x: xPos/12, width: smallPanelWidth/12, labelPos: xLabelPos/sideLength/12};
  
      panelPositions.push(smallPanelInfo);
      xPos += smallPanelWidth;
      xLabelPos += smallPanelWidth/2;
    }
    xPos += 1;

    for (let i = 0 ; i < noOfLargePanels ; i++){
      xPos += 1;
      xLabelPos += 1 + largePanelWidth/2;
      const largePanelInfo = {x: xPos/12, width: largePanelWidth/12, labelPos: xLabelPos/sideLength/12};

      panelPositions.push(largePanelInfo);
      xPos += largePanelWidth;
      xLabelPos += largePanelWidth/2;
    }

    return panelPositions;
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

  getOffestForPanel(){
    //when outside corner

    /*
    when it is outside corner thwn we need 2in extra gap on that corner
    when it is inside corner then we can give extra 1.25in + 1 to the panel length 
    */
  }

}
