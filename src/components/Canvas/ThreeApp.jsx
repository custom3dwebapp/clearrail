import React, { Component } from "react";
import * as THREE from "three";
// import { MTLLoader, OBJLoader } from "three-obj-mtl-loader";
// import OrbitControls from "three-orbitcontrols";

class ThreeScene extends Component {
  componentDidMount() {
    const width = this.mount.clientWidth;
    const height = this.mount.clientHeight;
    this.scene = new THREE.Scene();

    //Add Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setClearColor("#263238");
    this.renderer.setSize(width, height);
    this.mount.appendChild(this.renderer.domElement);

    //add Camera
    this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    // this.camera.position.z = 20; 
    this.camera.position.y = 50;
    this.camera.lookAt(new THREE.Vector3(0, 0, -1)) 
    this.cameraAspect = (width/height).toFixed(4);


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
    this.addModels();
    this.addContent();

    this.renderScene();
    //start animation
    this.start();
  }

  addContent() {
    const gridHelper = new THREE.GridHelper( 100, 50, '#373f44', '#373f44' );
    this.scene.add( gridHelper );
  }

  addModels() {
    // -----Step 1--------
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial({
      color: "#000000"
    });
    this.cube = new THREE.Mesh(geometry, material);
    this.scene.add(this.cube);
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
  animate = () => {
    // -----Step 3--------
    //Rotate Models
    if (this.cube) this.cube.rotation.y += 0.01;
    if (this.freedomMesh) this.freedomMesh.rotation.y += 0.01;

    this.renderScene();
    this.frameId = window.requestAnimationFrame(this.animate);
    if((this.mount.clientWidth/this.mount.clientHeight).toFixed(4) !== this.cameraAspect) this.resize();
  };
  renderScene = () => {
    if (this.renderer) this.renderer.render(this.scene, this.camera);
  };

  resize() {
        const canvas = this.renderer.domElement;
        const width = this.mount.clientWidth;
        const height = this.mount.clientHeight;
        this.camera.aspect = width/height;
        this.cameraAspect = (width/height).toFixed(4);

        this.camera.updateProjectionMatrix();
        this.renderer.setSize(
            width, height
        );
        this.renderer.setPixelRatio(window.devicePixelRatio);

    }

  render() {
    return (
      <div
        style={{width:"70vw", height:"100vh"}}
        ref={mount => {
          this.mount = mount;
        }}
      />
    );
  }
}
export default ThreeScene;
