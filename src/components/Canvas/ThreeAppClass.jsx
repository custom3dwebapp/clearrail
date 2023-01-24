import React, { Component } from "react";
import * as THREE from "three";
import { Measure } from "./DrawTool.js";
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'

export class ThreeAppClass {
  constructor(settings) {
    this.settings = settings;
    this.init();
  }

  init() {
    this.size = this.settings.size;

    this.onSetNumberOfSides = this.settings.onSetNumberOfSides;
    this.onSetSidesLength = this.settings.onSetSidesLength;
    this.onSetNorthAngles = this.settings.onSetNorthAngles;
    this.onIsUnitFt = this.settings.onIsUnitFt;

    this.scene = new THREE.Scene();
    this.shouldDraw = true;
    this.measure = null;

    this.addRenderer();

    this.addCamera();

    this.addLight();

    this.addContent();

    this.renderScene();

    this.start();

    this.setMouseEventListeners();
  }

  addRenderer() {
    //Add Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setClearColor("#f1f5f9");//"#263238");
    this.renderer.setSize(this.size.width, this.size.height);

    this.renderer.setPixelRatio(window.devicePixelRatio);
  }

  addCamera() {
    //add Camera
    this.camera = new THREE.PerspectiveCamera(
      75,
      this.size.width / this.size.height,
      0.1,
      1000
    );
    this.camera.position.y = 50;
    this.camera.lookAt(new THREE.Vector3(0, 0, -1));
    this.cameraAspect = (this.size.width / this.size.height).toFixed(4);
  }

  addLight() {
    //LIGHTS
    var lights = [];
    lights[0] = new THREE.PointLight(0x304ffe, 1, 0);
    lights[1] = new THREE.PointLight(0xffffff, 1, 0);
    lights[2] = new THREE.PointLight(0xffffff, 1, 0);
    lights[0].position.set(0, 200, 0);
    lights[1].position.set(100, 200, 100);
    lights[2].position.set(-100, -200, -100);
    this.scene.add(lights[0]);
    this.scene.add(lights[1]);
    this.scene.add(lights[2]);
  }

  addContent() {
    const gridHelper = new THREE.GridHelper(1000, 500, "#373f44", "#373f44");
    gridHelper.position.y = -0.1;
    this.scene.add(gridHelper);
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.1;
  }

  renderScene = () => {
    if (this.renderer) {
      this.renderer.render(this.scene, this.camera);
    }
  };

  start = () => {
    if (!this.frameId) {
      this.frameId = requestAnimationFrame(this.animate);
      const controls = new OrbitControls(this.camera, this.renderer.domElement)
      controls.enableRotate = false;
      controls.enablePan = false;
    }
  };

  restartCanvas = (isUnitFt) => {
    
    this.onSetNumberOfSides(0);
    this.onSetSidesLength([]);
    this.onSetNorthAngles([]);

    this.onIsUnitFt = isUnitFt

    this.shouldDraw = true;
    this.scene.children.forEach(child => {
      if (child.name === "measure") {
        this.scene.remove(child);
      }
    })
    this.measure = null;
    this.renderScene();
  }

  setMouseEventListeners() {
    this.renderer.domElement.addEventListener("mousemove", (e) => {
      this.onMouseMove(e);
    });

    this.renderer.domElement.addEventListener("mouseup", (e) => {
      this.onMouseUp(e);
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.shouldDraw) {
        this.shouldDraw = false;
        this.measure.removeMarker(this.measure.points.length - 1);
      }
      this.renderScene();
    });
  }
  onMouseMove(e) {
    if (!this.shouldDraw) return;
    const mousePos = this.getMousePos(e);

    if (this.measure === null) {
      this.measure = new Measure();
      const unit = this.onIsUnitFt ? "ft" : "in";
      this.measure.init(this.scene, unit);
      // this.measure.updateInitialUnit(this.onIsUnitFt);
      this.measure.addMarker(mousePos);
      return;
    }
    this.measure.setPosition(this.measure.points.length - 1, mousePos);
    this.renderScene();
  }
  onMouseUp(e) {
    if (!this.shouldDraw) return;

    if (e.button === 0) {
      const mousePos = this.getMousePos(e);
      this.measure.setPosition(this.measure.points.length - 1, mousePos);
      this.measure.addMarker(mousePos);
      if(this.measure.points.length > 2) {
        this.onSetNumberOfSides(this.measure.points.length - 2);
        this.onSetSidesLength(this.measure.sidesLength);
        this.onSetNorthAngles(this.measure.northAngles)

      }
    } else {
      this.measure.removeMarker(this.measure.points.length - 1);
      this.shouldDraw = false;
    }
    this.renderScene();
  }

  getMousePos(e) {
    const canvas = this.renderer.domElement;

    const { top, left } = this.getOffset(canvas);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    var vector = new THREE.Vector2();
    vector.set(
      ((e.clientX - left) / width) * 2 - 1,
      -((e.clientY - top) / height) * 2 + 1
    );

    var raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    raycaster.setFromCamera(vector, this.camera);

    var mouseVectorOnPlane = new THREE.Vector3();
    var planeXZ = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    raycaster.ray.intersectPlane(planeXZ, mouseVectorOnPlane);
    return mouseVectorOnPlane;
  }

  getOffset = (el) => {
    let x = 0;
    let y = 0;
    while (el && !Number.isNaN(el.offsetLeft) && !Number.isNaN(el.offsetTop)) {
      x += el.offsetLeft - el.scrollLeft;
      y += el.offsetTop - el.scrollTop;
      el = el.offsetParent;
    }
    return { top: y, left: x };
  };

  animate = () => {
    this.renderScene();
    this.frameId = window.requestAnimationFrame(this.animate);
  };

  resize(size) {
    this.size = size;
    const width = this.size.width;
    const height = this.size.height;
    this.camera.aspect = width / height;
    this.cameraAspect = (width / height).toFixed(4);

    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio);
  }

  renderViewport = (mount) => {
    if (mount.current && !this.mount) {
      this.mount = mount.current;
      this.mount.appendChild(this.renderer.domElement);
    }
  };

  generateFinalDrawing = (sidesLength, northAngles) => {
    if(!this.mount) return;
    if(!this.measure) return;
    if(this.measure.length < 2) return;
    // setTimeout(() => {
    //   this.measure.visible = false;
    // }, 2000);
    const points = [];
    points.push(this.measure.points[0]);

    for(let i = 0; i < sidesLength.length; i++) {
      const point = points[points.length - 1];
      const length = sidesLength[i];
      const angle = northAngles[i];
      const newPoint = this.getNewPoint(point, length, angle);
      points.push(newPoint);
      const trialMesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshBasicMaterial({color: 0x0000ff}));
      trialMesh.position.set(newPoint.position.x, newPoint.position.y, newPoint.position.z);
      this.scene.add(trialMesh);

    }
  }

  getNewPoint = (point, length, angle) => {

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
