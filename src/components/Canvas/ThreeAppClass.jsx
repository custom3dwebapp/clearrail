import React, { Component } from "react";
import * as THREE from "three";
import { Measure } from "./DrawTool.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TransformControls } from "three/examples/jsm/controls/TransformControls.js";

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
    this.onSetCanChangeUnit = this.settings.onSetCanChangeUnit;
    this.getTransformControlActive = this.settings.getTransformControlActive;

    this.scene = new THREE.Scene();
    this.shouldDraw = true;
    this.measure = null;

    this.addRenderer();

    this.addCamera();

    this.addLight();

    //this.addImage("/background.png");

    this.addContent();

    this.renderScene();

    this.start();

    this.setMouseEventListeners();

    this.addTransformControls();

    this.textsInScene = {};
  }

  updateTransformControl(state) {
    this.getTransformControlActive = state;
    this.setSelectedObject(null);
  }

  updateTextAnnotations(state) {
    this.textAnnotations = state;
    this.addText(this.textAnnotations);
  }

  updateBackgroundImage(imageBase64String) {
    //this.textAnnotations = state;
    this.addImage(imageBase64String);
  }

  addRenderer() {
    //Add Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setClearColor("#f1f5f9"); //"#263238");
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

  addImage(imageBase64String) {
    if (!imageBase64String) return;
    // instantiate a loader
    var loader = new THREE.TextureLoader();

    // Load an image
    loader.load(
      imageBase64String,
      (texture) => {
        // Once the texture is loaded, we can use it
        const image = texture.image;
        const width = image.width;
        const height = image.height;

        // Determine the aspect ratio of the image
        const aspectRatio = width / height;

        // Choose a dimension for the plane
        // The other dimension will be determined based on the aspect ratio
        const planeWidth = 100; // choose a suitable value
        const planeHeight = planeWidth / aspectRatio;

        // Now, create the plane geometry with the correct dimensions
        const geometry = new THREE.PlaneGeometry(planeWidth, planeHeight);

        const material = new THREE.MeshBasicMaterial({
          map: texture,
          side: THREE.DoubleSide,
        });

        const plane = new THREE.Mesh(geometry, material);
        plane.position.set(0, 0, 10);
        plane.rotation.x = -Math.PI / 2;

        this.scene.add(plane);
        //this.setSelectedObject(plane);
      },
      undefined,
      (error) => {
        console.error("An error occurred while loading the texture.", error);
      }
    );
  }

  addText(textStrings) {
    const loader = new FontLoader();
    loader.load(
      "/font.json",
      (font) => {
        const color = 0x006699;

        const matLite = new THREE.MeshBasicMaterial({
          color: color,
          transparent: true,
          opacity: 1,
          side: THREE.DoubleSide,
        });

        for (let [index, textString] of textStrings.entries()) {
          console.log(textString);
          if (!this.textsInScene[`${index}-${textString}`]) {
            const shapes = font.generateShapes(textString, 2);

            const geometry = new THREE.ShapeGeometry(shapes);

            const text = new THREE.Mesh(geometry, matLite);
            text.position.set(-40, 10, -20 * index);
            text.rotation.x = -Math.PI / 2;

            this.scene.add(text);
            this.textsInScene[`${index}-${textString}`] = text;
          }
          //this.setSelectedObject(text);
        }
      },
      undefined,
      (error) => {
        console.error("An error occurred while loading the texture.", error);
      }
    ); //end load function
  }

  addTransformControls() {
    this.transformControls = new TransformControls(
      this.camera,
      this.renderer.domElement
    );
    this.scene.add(this.transformControls);

    // Listen to clicking event to enable controls
    this.renderer.domElement.addEventListener(
      "click",
      this.onObjectClick,
      true
    );
  }

  onObjectClick = (event) => {
    event.preventDefault();
    if (!this.getTransformControlActive) {
      return;
    }

    const mouse = new THREE.Vector2();
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, this.camera);

    const selectableObjects = this.scene.children.filter(
      (child) => child.isMesh
    );

    const intersects = raycaster.intersectObjects(selectableObjects);

    if (intersects.length > 0) {
      const selectedObject = intersects[0].object;
      this.setSelectedObject(selectedObject);
    } else {
      this.transformControls.detach();
      this.selectedObject = null;
      console.log("this is happening");
    }
  };

  setSelectedObject(object) {
    if (!this.getTransformControlActive) {
      this.transformControls.detach();
      this.selectedObject = null;
    } else {
      this.selectedObject = object;
      if (this.selectedObject)
        this.transformControls.attach(this.selectedObject);
    }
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
    this.gridHelperFt = new THREE.GridHelper(1000, 1000, "#373f44", "#373f44");
    // this.gridHelperFt.position.y = -0.01;
    this.gridHelperFt.material.transparent = true;
    this.gridHelperFt.material.opacity = 0.1;

    this.gridHelperIn = new THREE.GridHelper(
      1000,
      1000 * 12,
      "#373f44",
      "#373f44"
    );
    // this.gridHelperIn.position.y = -0.01;
    this.gridHelperIn.material.transparent = true;
    this.gridHelperIn.material.opacity = 0.1;

    this.scene.add(this.gridHelperFt, this.gridHelperIn);

    let axesHelper = new THREE.AxesHelper(1000);
    // this.scene.add( axesHelper );
  }

  renderScene = () => {
    if (this.renderer) {
      this.renderer.render(this.scene, this.camera);
    }
  };

  start = () => {
    if (!this.frameId) {
      this.frameId = requestAnimationFrame(this.animate);
      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableRotate = false;
      // controls.enablePan = false;
    }
  };

  restartCanvas = (isUnitFt) => {
    this.gridHelperFt.visible = true;

    this.onSetNumberOfSides(0);
    this.onSetSidesLength([]);
    this.onSetNorthAngles([]);
    this.onSetCanChangeUnit(false);

    // this.onIsUnitFt = isUnitFt

    this.shouldDraw = true;
    this.scene.children.forEach((child) => {
      if (child.name === "measure") {
        this.scene.remove(child);
      }
    });
    this.measure = null;
    this.renderScene();
  };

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
        this.onSetCanChangeUnit(true);
      }
      this.renderScene();
    });
  }
  onMouseMove(e) {
    // this.controls.target.set(mousePos.x,mousePos.y,0);
    if (!this.shouldDraw) return;

    const mousePos = this.getMousePos(e);

    if (this.measure === null) {
      this.measure = new Measure();
      const unit = this.onIsUnitFt() ? "ft" : "in";
      this.measure.init(this.scene, unit);
      // this.measure.updateInitialUnit(this.onIsUnitFt);
      this.measure.addMarker(mousePos);
      this.measure.setPosition(this.measure.points.length - 1, mousePos);
      return;
    }
    this.measure.setPosition(this.measure.points.length - 1, mousePos);

    this.renderScene();
  }
  onMouseUp(e) {
    if (!this.shouldDraw || this.getTransformControlActive) return;

    if (e.button === 0) {
      const mousePos = this.getMousePos(e);
      this.measure.addMarker(mousePos);
      this.measure.setPosition(this.measure.points.length - 1, mousePos);
      if (this.measure.points.length > 2) {
        this.onSetNumberOfSides(this.measure.points.length - 2);
        this.onSetSidesLength(this.measure.sidesLength);
        this.onSetNorthAngles(this.measure.northAngles);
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
    this.gridHelperIn.visible = this.camera.position.y < 20;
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

  generateFinalDrawing = (distanceFromGP) => {
    this.gridHelperFt.visible = false;
    this.measure.updateFinalDrawing(distanceFromGP);

    this.renderer.setPixelRatio(window.devicePixelRatio);
  };

  generateDrawingWithJson = (jsonData) => {
    // this.gridHelperFt.visible = false;

    // this.measure.points = Array.from(jsonData.points, (b) => {
    //   const point = {position : new THREE.Vector3(b.position.x, b.position.y, b.position.z)};
    //   return point})
    // this.measure.skipEdges = jsonData.skipEdges;
    // this.measure.unit = jsonData.unit;
    console.log(jsonData.skipEdges);
    for (let i = 0; i < jsonData.points.length; i++) {
      const jsonPoint = jsonData.points[i];
      const point = new THREE.Vector3(
        jsonPoint.position.x,
        jsonPoint.position.y,
        jsonPoint.position.z
      );
      console.log(i);
      this.measure.addMarker(point, jsonData.skipEdges.includes(i - 1));
      this.measure.setPosition(i, point);
    }
    this.onSetNumberOfSides(this.measure.points.length - 2);
    this.onSetSidesLength(this.measure.sidesLength);
    this.measure.removeMarker(this.measure.points.length - 1);
    this.onSetNorthAngles(this.measure.northAngles);

    //  this.measure.addMarker(mousePos);
    //   this.measure.setPosition(this.measure.points.length - 1, mousePos);

    this.shouldDraw = false;
  };

  downloadDrawing = (distanceFromGP) => {
    console.log("download drawing clicked");
    console.log(this.measure.points);
    console.log(this.measure.skipEdges);
    console.log(this.measure.unit);
    const data = {
      points: this.measure.points,
      skipEdges: this.measure.skipEdges,
      unit: this.measure.unit,
      distanceFromGP: distanceFromGP,
    };

    const jsonData = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonData], { type: "application/json" });

    // Create download link
    const downloadLink = document.createElement("a");
    downloadLink.href = URL.createObjectURL(blob);
    downloadLink.download = "data.json";

    // Trigger download
    downloadLink.click();

    // Clean up
    URL.revokeObjectURL(downloadLink.href);
    // document.body.removeChild(downloadLink);
  };
}
