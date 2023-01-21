import React, { Component } from "react";
import * as THREE from "three";
import { Measure } from "./DrawTool.js";

class ThreeScene extends Component {
  componentDidMount() {
    const width = this.mount.clientWidth;
    const height = this.mount.clientHeight;
    this.scene = new THREE.Scene();
    this.actionState = "none";
    this.shouldDraw = true;
    this.measure = null;

    //Add Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setClearColor("#263238");
    this.renderer.setSize(width, height);
    this.mount.appendChild(this.renderer.domElement);

    //add Camera
    this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    this.camera.position.y = 50;
    this.camera.lookAt(new THREE.Vector3(0, 0, -1));
    this.cameraAspect = (width / height).toFixed(4);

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

    //Simple Box with WireFrame
    // this.addModels();
    this.addContent();

    this.renderScene();
    //start animation
    this.start();
    this.setMouseEventListeners();
  }

  addContent() {
    const gridHelper = new THREE.GridHelper(100, 50, "#373f44", "#373f44");
    this.scene.add(gridHelper);
    //add axes helper
    // const axesHelper = new THREE.AxesHelper(50);
    // this.scene.add(axesHelper);

    this.actionState = "active";
  }

  addModels() {
    // -----Step 1--------
  }

  componentWillUnmount() {
    this.stop();
    this.mount.removeChild(this.renderer.domElement);
  }
  start = () => {
    if (!this.frameId) {
      this.frameId = requestAnimationFrame(this.animate);
    }
  };
  stop = () => {
    cancelAnimationFrame(this.frameId);
  };

  setMouseEventListeners() {
    this.renderer.domElement.addEventListener("mousemove", (e) => {
      this.onMouseMove(e);
    });

    this.renderer.domElement.addEventListener("mouseup", (e) => {
      this.onMouseUp(e);
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.actionState === "active") {
        this.actionState = "none";
        this.shouldDraw = false;
        this.measure.removeMarker(this.measure.points.length - 1);
      }
      this.renderScene();
    });
  }
  onMouseMove(e) {
    if (!this.shouldDraw) return;
    if (this.actionState === "none") return;
    const mousePos = this.getMousePos(e);

    if (this.measure === null) {
      this.measure = new Measure();
      this.measure.init(this.scene);
      this.measure.addMarker(mousePos);
      return;
    }
    this.measure.setPosition(this.measure.points.length - 1, mousePos);
    this.renderScene();
  }
  onMouseUp(e) {
    if (!this.shouldDraw) return;
    if (this.actionState === "none") return;

    if (e.button === 0) {
      const mousePos = this.getMousePos(e);
      this.measure.setPosition(this.measure.points.length - 1, mousePos);
      this.measure.addMarker(mousePos);
    } else {
      this.measure.removeMarker(this.measure.points.length - 1);
      this.actionState = "none";
      this.shouldDraw = false;
    }
    this.renderScene();
    console.log(this.measure);
    this.measure.children.forEach(child => {
      console.log(child);
      })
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
    if (
      (this.mount.clientWidth / this.mount.clientHeight).toFixed(4) !==
      this.cameraAspect
    )
      this.resize();
  };
  renderScene = () => {
    if (this.renderer) this.renderer.render(this.scene, this.camera);
  };

  resize() {
    // const canvas = this.renderer.domElement;
    const width = this.mount.clientWidth;
    const height = this.mount.clientHeight;
    this.camera.aspect = width / height;
    this.cameraAspect = (width / height).toFixed(4);

    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio);
  }

  render() {
    return (
      <div
        style={{ width: "77vw", height: "100vh" }}
        ref={(mount) => {
          this.mount = mount;
        }}
      />
    );
  }
}
export default ThreeScene;
