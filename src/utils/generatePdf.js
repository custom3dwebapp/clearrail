import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import * as THREE from "three";

export const generatePDF = (input = null) => {
  input = document.getElementById("printCanvasxx");

  html2canvas(input).then((canvas) => {
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({
      orientation: "landscape", // or 'portrait', depending on your needs
      unit: "mm", // units to use when specifying dimensions, can also be 'mm', 'cm', etc.
      format: [canvas.width * 0.264583, canvas.height * 0.264583], // set the format to the dimensions of the canvas
    });
    pdf.addImage(
      imgData,
      "PNG",
      0,
      0,
      canvas.width * 0.264583,
      canvas.height * 0.264583
    );
    //pdf.save("download.pdf");

    const quote_dom = document.getElementById("quote_id_0");
    if (quote_dom) {
      html2canvas(quote_dom, {
        windowWidth: quote_dom.offsetWidth,
        windowHeight: quote_dom.scrollHeight,
        scrollY: 0, // You might want to adjust these scroll values depending on your element's positioning
        scrollX: 0,
      }).then((canvas2) => {
        const imgData2 = canvas2.toDataURL("image/png");

        pdf.addPage([canvas2.width * 2, canvas2.height * 2]);
        pdf.addImage(
          imgData2,
          "PNG",
          0,
          0,
          canvas2.width * 0.264583,
          canvas2.height * 0.264583
        );

        pdf.save("download.pdf");
      });
    }
  });
};

export const generatePDFRenderTargets = (scene, camera, renderer) => {
  let scaleFactor = 1; // adjust this to change the amount of supersampling

  let width = window.innerWidth;
  let height = window.innerHeight;

  // Create a WebGLRenderTarget
  let renderTarget = new THREE.WebGLRenderTarget(
    width * scaleFactor,
    height * scaleFactor
  );

  // Render the scene into the render target
  renderer.setRenderTarget(renderTarget);
  renderer.setClearColor(0xffffff, 1); // white background
  //console.log("scene", scene);
  scene.children.forEach((child) => {
    if (child instanceof THREE.GridHelper) {
      child.visible = false;
    }
  });
  renderer.render(scene, camera);
  renderer.setRenderTarget(null); // set back to default render target

  renderer.setClearColor(0xf1f5f9, 1); // white background
  scene.children.forEach((child) => {
    if (child instanceof THREE.GridHelper) {
      child.visible = true;
    }
  });

  // Read the pixel data from the WebGLRenderTarget
  let pixelBuffer = new Uint8Array(
    4 * width * height * scaleFactor * scaleFactor
  );
  renderer.readRenderTargetPixels(
    renderTarget,
    0,
    0,
    width * scaleFactor,
    height * scaleFactor,
    pixelBuffer
  );

  // Create a 2D canvas and draw the pixels onto it
  let canvas = document.createElement("canvas");
  canvas.width = width * scaleFactor;
  canvas.height = height * scaleFactor;
  let context = canvas.getContext("2d");

  let imageData = context.createImageData(
    width * scaleFactor,
    height * scaleFactor
  );
  imageData.data.set(pixelBuffer);

  // Flip the pixel data vertically
  for (let y = 0; y < height * scaleFactor; y++) {
    for (let x = 0; x < width * scaleFactor; x++) {
      let indexSource = (y * width * scaleFactor + x) * 4;
      let indexDest =
        ((height * scaleFactor - y - 1) * width * scaleFactor + x) * 4;
      imageData.data[indexDest] = pixelBuffer[indexSource]; // Red
      imageData.data[indexDest + 1] = pixelBuffer[indexSource + 1]; // Green
      imageData.data[indexDest + 2] = pixelBuffer[indexSource + 2]; // Blue
      imageData.data[indexDest + 3] = pixelBuffer[indexSource + 3]; // Alpha
    }
  }

  context.putImageData(imageData, 0, 0);

  // Scale the image down to the target resolution
  let finalCanvas = document.createElement("canvas");
  finalCanvas.width = width;
  finalCanvas.height = height;
  let finalContext = finalCanvas.getContext("2d");
  finalContext.drawImage(
    canvas,
    0,
    0,
    width * scaleFactor,
    height * scaleFactor,
    0,
    0,
    width,
    height
  );

  //   // Get the image data URL from the canvas
  let imgData = finalCanvas.toDataURL("image/jpeg", 1);

  const pdf = new jsPDF({
    orientation: "landscape", // or 'portrait', depending on your needs
    unit: "px",
    format: [canvas.width, canvas.height],
  });
  pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
  const quote_dom = document.getElementById("quote_id_0");
  if (quote_dom) {
    html2canvas(quote_dom, {
      windowWidth: quote_dom.scrollWidth,
      windowHeight: quote_dom.scrollHeight,
      scrollY: 0, // You might want to adjust these scroll values depending on your element's positioning
      scrollX: 0,
    }).then((canvas2) => {
      const imgData2 = canvas2.toDataURL("image/png");
      pdf.addPage([canvas2.width * 2.8, canvas2.height * 0.26]);
      pdf.addImage(
        imgData2,
        "PNG",
        0,
        0,
        canvas2.width * 0.264583,
        canvas2.height * 0.264583
      );

      pdf.save("download.pdf");
    });
  }

  //   pdf.save("download.pdf");

  //   // Create an img element and set its src to the image data
  //   let img = document.createElement("img");
  //   img.src = imgData;
};
