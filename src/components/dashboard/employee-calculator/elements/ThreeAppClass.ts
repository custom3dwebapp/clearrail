import * as THREE from "three";
import { Measure } from "./DrawTool";
// @ts-ignore
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
// @ts-ignore
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
// @ts-ignore
import { TransformControls } from "three/examples/jsm/controls/TransformControls.js";
// @ts-ignore
import { DragControls } from "three/examples/jsm/controls/DragControls.js";

export class ThreeAppClass {
  settings: any;
  size: { width: number; height: number };
  onSetNumberOfSides: any;
  onSetSidesLength: any;
  onSetNorthAngles: any;
  onIsUnitFt: any;
  onSetCanChangeUnit: any;
  getTransformControlActive: any;
  showPrompt: any;
  getPointsDistance: any;
  setObjectDeleteIcon: any;
  scene: THREE.Scene;
  shouldDraw: boolean;
  measure: any;
  renderer: THREE.WebGLRenderer;
  camera: THREE.PerspectiveCamera;
  cameraAspect: string;
  gridHelperFt: any;
  gridHelperIn: any;
  frameId: number | null;
  controls: any;
  transformControls: any;
  mount: any;
  textsInScene: Record<string, any>;
  textAnnotations: any;
  selectedObject: any;

  constructor(settings: any) {
    this.settings = settings;
    this.size = { width: 0, height: 0 };
    this.scene = new THREE.Scene();
    this.shouldDraw = true;
    this.measure = null;
    this.renderer = null as any;
    this.camera = null as any;
    this.cameraAspect = "";
    this.frameId = null;
    this.mount = null;
    this.textsInScene = {};
    this.selectedObject = null;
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
    this.showPrompt = this.settings.onSetShowPrompt;
    this.getPointsDistance = this.settings.onGetPointsDistance;
    this.setObjectDeleteIcon = this.settings.onSetObjectDeleteIcon;
    this.scene = new THREE.Scene();
    this.shouldDraw = true;
    this.measure = null;
    //this.addedImages = []; // Store added images
    //this.addedTexts = [];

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

  updateTransformControl(state: any) {
    this.getTransformControlActive = state;
    this.setSelectedObject(null);
  }

  updateTextAnnotations(state: any) {
    this.textAnnotations = state;
    this.addText(this.textAnnotations);
  }

  updateBackgroundImage(imageBase64String: string) {
    //this.textAnnotations = state;
    this.addImage(imageBase64String);
  }

  addRenderer() {
    //Add Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
    });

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

  addImage(imageBase64String: string) {
    if (!imageBase64String) return;
    // instantiate a loader
    var loader = new THREE.TextureLoader();

    // Load an image
    loader.load(
      imageBase64String,
      (texture: any) => {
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
        plane.position.set(0, -0.1, 0);
        plane.rotation.x = -Math.PI / 2;

        this.scene.add(plane);

        this.showPrompt();

        // Create a Raycaster instance
        let raycaster = new THREE.Raycaster();
        let mouse = new THREE.Vector2();

        let points: THREE.Vector3[] = []; // Store selected points here
        let spheres: THREE.Mesh[] = []; // Store added spheres here

        // Add an event listener for the mouse click event
        const onClick = (event: MouseEvent) => {
          // Convert the mouse position to normalized device coordinates (NDC)
          mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
          mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

          // Update the picking ray with the camera and mouse position
          raycaster.setFromCamera(mouse, this.camera);

          // Calculate objects intersecting the picking ray
          const intersects = raycaster.intersectObjects([plane]);

          if (intersects.length > 0) {
            // The user clicked the plane, add a point here
            points.push(intersects[0].point);
            console.log(
              "point from rahuls implementation",
              intersects[0].point
            );
            const mousePos = this.getMousePos(event);
            // Add a small sphere geometry at the picked location
            let sphereGeo = new THREE.SphereGeometry(0.2, 32, 32);
            let sphereMat = new THREE.MeshBasicMaterial({ color: 0xff0000 }); // Red color
            let sphere = new THREE.Mesh(sphereGeo, sphereMat);
            sphere.position.copy(intersects[0].point);

            this.scene.add(sphere);
            spheres.push(sphere);

            // If we have two points, calculate the distance and log it
            if (points.length === 2) {
              let distance = points[0].distanceTo(points[1]);

              // Clear points
              points.length = 0;
              this.renderer.domElement.removeEventListener(
                "click",
                onClick,
                false
              );

              this.getPointsDistance({ plane: plane, distance: distance });

              // plane.scale.x = actualDimension / distance;
              // plane.scale.y = actualDimension / distance;
              for (let sphere of spheres) {
                this.scene.remove(sphere);
              }
              spheres.length = 0;
            }
          }
        };
        // Add an event listener for the mouse click event
        this.renderer.domElement.addEventListener("click", onClick, false);
      },
      undefined,
      (error: any) => {
        console.error("An error occurred while loading the texture.", error);
      }
    );
  }

  addText(textString: string) {
    const loader = new FontLoader();
    loader.load(
      "/font.json",
      (font: any) => {
        const color = 0x000;

        const matLite = new THREE.MeshBasicMaterial({
          color: color,
          transparent: true,
          opacity: 1,
          side: THREE.DoubleSide,
        });
        const planeMaterial = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0,
        });

        const shapes = font.generateShapes(textString, 2);

        const geometry = new THREE.ShapeGeometry(shapes);

        const text = new THREE.Mesh(geometry, matLite);
        const planeGeometry = new THREE.PlaneGeometry(10, 10);
        const plane = new THREE.Mesh(planeGeometry, planeMaterial);

        const group = new THREE.Group();
        group.add(text);
        group.add(plane);
        group.name = "TextGroup";
        // Position and rotate the group
        // const position = this.getMousePos()
        group.position.set(0, 0, -5);
        group.rotation.x = -Math.PI / 2;

        this.scene.add(group);
      },
      undefined,
      (error: any) => {
        console.error("An error occurred while loading the texture.", error);
      }
    ); //end load function
  }

  addTransformControls() {
    this.transformControls = new TransformControls(
      this.camera,
      this.renderer.domElement
    );
    this.transformControls.showY = false;
    //this.transformControls.mode = "rotate";
    this.scene.add(this.transformControls);

    // Listen to clicking event to enable controls
    this.renderer.domElement.addEventListener(
      "click",
      this.onObjectClick,
      true
    );
  }

  onObjectClick = (event: MouseEvent) => {
    event.preventDefault();
    if (!this.getTransformControlActive) {
      return;
    }

    const mouse = new THREE.Vector2();
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, this.camera);

    const selectableObjects = this.scene.children.filter((child: any) => {
      if (child.isMesh) return true;
      if (
        child.isGroup &&
        child.children.some((grandChild: any) => grandChild.isMesh)
      )
        return true;
      return false;
    });

    const intersects = raycaster.intersectObjects(selectableObjects);

    if (intersects.length > 0) {
      let selectedObject: any = intersects[0].object;
      if (selectedObject.parent.isGroup) {
        selectedObject = selectedObject.parent;
      }
      this.setSelectedObject(selectedObject);

      // let controls = new DragControls(
      //   [selectedObject],
      //   this.camera,
      //   this.renderer.domElement
      // );
      // controls.addEventListener("drag", this.render);

      const removeObject = () => {
        this.scene.remove(selectedObject);
        this.transformControls.detach();
        this.selectedObject = null;
      };
      this.setObjectDeleteIcon(removeObject);
    } else {
      this.transformControls.detach();
      this.selectedObject = null;
      this.setObjectDeleteIcon(null);
    }
  };

  setSelectedObject(object: any) {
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
    var lights: THREE.PointLight[] = [];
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

  restartCanvas = (isUnitFt: boolean) => {
    this.gridHelperFt.visible = true;

    this.onSetNumberOfSides(0);
    this.onSetSidesLength([]);
    this.onSetNorthAngles([]);
    this.onSetCanChangeUnit(false);

    // this.onIsUnitFt = isUnitFt

    this.shouldDraw = true;
    this.scene.children.forEach((child: any) => {
      if (child.name === "measure") {
        this.scene.remove(child);
      }
    });
    this.measure = null;
    this.renderScene();
  };

  setMouseEventListeners() {
    this.renderer.domElement.addEventListener("mousemove", (e: MouseEvent) => {
      this.onMouseMove(e);
    });

    this.renderer.domElement.addEventListener("mouseup", (e: MouseEvent) => {
      this.onMouseUp(e);
    });

    window.addEventListener("keydown", (e: KeyboardEvent) => {
      if (e.key === "Escape" && this.shouldDraw) {
        this.shouldDraw = false;
        this.measure.removeMarker(this.measure.points.length - 1);
        this.onSetCanChangeUnit(true);
      }
      if (e.key === "Backspace" && this.shouldDraw) {
        this.measure.removeMarker(this.measure.points.length - 1);
        this.onSetCanChangeUnit(true);
      }

      this.renderScene();
    });
  }
  onMouseMove(e: MouseEvent) {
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
  onMouseUp(e: MouseEvent) {
    if (!this.shouldDraw || this.getTransformControlActive) return;

    if (e.button === 0) {
      const mousePos = this.getMousePos(e);
      this.measure.addMarker(mousePos);
      this.measure.setPosition(this.measure.points.length - 1, mousePos);
      if (this.measure.points.length > 2) {
        // sidesLength already excludes shift-skipped edges; use its length so
        // the form's side count matches what is actually billable.
        this.onSetNumberOfSides(this.measure.sidesLength.length);
        this.onSetSidesLength(this.measure.sidesLength);
        this.onSetNorthAngles(this.measure.northAngles);
      }
    } else {
      console.log("right click")
      this.measure.removeMarker(this.measure.points.length - 1);
      this.shouldDraw = false;
      this.onSetCanChangeUnit(true);
    }
    this.renderScene();
  }

  getMousePos(e: MouseEvent) {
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

  getOffset = (el: any): { top: number; left: number } => {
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

  resize(size: { width: number; height: number }) {
    this.size = size;
    const width = this.size.width;
    const height = this.size.height;
    this.camera.aspect = width / height;
    this.cameraAspect = (width / height).toFixed(4);

    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio);
  }

  // Temporarily render the WebGL canvas at a higher pixel ratio so a PDF/PNG
  // export captures the geometry and dimension text crisply. The CSS size is
  // unchanged (setPixelRatio keeps updateStyle off), so on-screen layout and
  // the captured image's dimensions stay the same — only the backing-store
  // resolution grows. Pair with restorePixelRatio() once the capture is done.
  setExportPixelRatio = (ratio: number) => {
    if (!this.renderer) return;
    this.renderer.setPixelRatio(ratio);
    this.renderScene();
  };

  restorePixelRatio = () => {
    if (!this.renderer) return;
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderScene();
  };

  renderViewport = (mount: { current: HTMLDivElement | null }) => {
    if (mount.current && !this.mount) {
      this.mount = mount.current;
      this.mount.appendChild(this.renderer.domElement);
    }
  };

  generateFinalDrawing = (distanceFromGP: any) => {
    this.gridHelperFt.visible = false;
    this.measure.updateFinalDrawing(distanceFromGP);

    this.renderer.setPixelRatio(window.devicePixelRatio);
  };

  // skipTrim=true is used by the DB-load path in employee-calculator. The
  // file-load flow (downloadDrawing + Open File) saves with an extra
  // "cursor-preview" marker, and the original code below removes one
  // marker on load to compensate. Our DB save already captures the final
  // state (no preview), so for that path we skip the trim — otherwise
  // each reload would lose one real point/side.
  generateDrawingWithJson = (jsonData: any, skipTrim: boolean = false) => {
    // measure is lazily created on first canvas click — when restoring from
    // saved data there's been no click, so initialize it here.
    if (this.measure === null) {
      this.measure = new Measure();
      const unit =
        jsonData.unit || (this.onIsUnitFt() ? "ft" : "in");
      this.measure.init(this.scene, unit);
    }

    if (jsonData.points) {
      for (let i = 0; i < jsonData.points.length; i++) {
        const jsonPoint = jsonData.points[i];
        const point = new THREE.Vector3(
          jsonPoint.position.x,
          jsonPoint.position.y,
          jsonPoint.position.z
        );
        // Restore the point at its EXACT saved coordinates. addMarker already
        // places it there; we must NOT call setPosition here, because that runs
        // the live-drawing snapping logic (snap-to-angle + snap-to-1/8" +
        // recompute position from the previous point). On reload that re-snap
        // shifts every point off its saved spot and cascades down the chain,
        // changing segment lengths (e.g. 179" -> 193") while angles still look
        // right. The update()/updateNorthAngles() calls below rebuild edges,
        // labels and lengths from these exact positions.
        this.measure.addMarker(point);
      }

      // Restore the skipped (gap) edges from the saved indices verbatim, where
      // edge k is the segment points[k] -> points[k+1]. The live-draw path
      // encodes these via addMarker's "points.length - 2" offset, which only
      // lines up while a cursor-preview marker trails the array. On reload
      // there is no preview, so replaying that offset shifted every gap down
      // by one and compounded with multiple gaps. Assigning the saved indices
      // directly is exact for any number of gaps.
      this.measure.skipEdges = Array.isArray(jsonData.skipEdges)
        ? [...jsonData.skipEdges]
        : [];
      this.measure.update();
      this.measure.updateNorthAngles();

      if (!skipTrim) {
        this.onSetNumberOfSides(this.measure.sidesLength.length);
        this.onSetSidesLength(this.measure.sidesLength);
        this.measure.removeMarker(this.measure.points.length - 1);
        this.onSetNorthAngles(this.measure.northAngles);
      }
    }

    //  this.measure.addMarker(mousePos);
    //   this.measure.setPosition(this.measure.points.length - 1, mousePos);

    jsonData.objects.forEach((jsonObject: any) => {
      const loader = new THREE.ObjectLoader();
      const obj = loader.parse(jsonObject);
      this.scene.add(obj);
    });

    this.shouldDraw = false;
  };

  // Returns the same shape that downloadDrawing serializes — used by the
  // employee-calculator entry persistence so reloads can restore the canvas
  // via generateDrawingWithJson. Explicitly converts THREE.Vector3 instances
  // on point.position to plain {x,y,z} objects (Convex rejects class
  // instances). Other fields are already plain JSON.
  getDrawingData = (distanceFromGP: any) => {
    const objects = this.scene.children.filter(
      (obj: any) =>
        obj instanceof THREE.Group ||
        (obj instanceof THREE.Mesh &&
          obj.geometry instanceof THREE.PlaneGeometry)
    );
    return {
      points: this.measure.points.map((p: any) => ({
        position: {
          x: p.position.x,
          y: p.position.y,
          z: p.position.z,
        },
      })),
      skipEdges: [...this.measure.skipEdges],
      unit: this.measure.unit,
      distanceFromGP: distanceFromGP,
      objects: objects.map((object: any) =>
        JSON.parse(JSON.stringify(object.toJSON())),
      ),
    };
  };

  downloadDrawing = (distanceFromGP: any) => {
    const data = this.getDrawingData(distanceFromGP);
    const jsonData = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonData], { type: "application/json" });

    // Create download link
    const downloadLink = document.createElement("a");
    downloadLink.href = URL.createObjectURL(blob);
    const name = prompt("What is the name for the file?");
    downloadLink.download = name ? `${name}.json` : "drawing.json";

    // Trigger download
    downloadLink.click();

    // Clean up
    URL.revokeObjectURL(downloadLink.href);
    // document.body.removeChild(downloadLink);
  };

  showNotification(message: string) {
    // Create a div for the notification
    let notification = document.createElement("div");

    // Create a button for the notification
    let button = document.createElement("button");
    button.innerText = "OK";

    // Set the text of the notification
    notification.innerText = message;

    // Add the button to the notification
    notification.appendChild(button);

    // Style the notification
    notification.style.position = "fixed";
    notification.style.top = "10px";
    notification.style.right = "10px";
    notification.style.padding = "10px";
    notification.style.background = "#4caf50";
    notification.style.color = "white";

    // Add the notification to the page
    document.body.appendChild(notification);

    // When the button is clicked, remove the notification
    button.addEventListener("click", () => {
      notification.remove();
    });
  }
}
