const fs = require("fs");

function glassCalculator(sideLength) {
  let gapLength =
    Math.floor(sideLength) % 2 === 0
      ? Math.floor((sideLength - 2.01) / 72) + 2
      : Math.floor((sideLength - 3.01) / 72) + 3;

  let glassableLength = sideLength - gapLength;

  let noOfPanels = Math.ceil((sideLength - gapLength) / 72);

  let panelLength =
    Math.floor(glassableLength / noOfPanels) % 2 === 0
      ? Math.floor(glassableLength / noOfPanels)
      : Math.floor(glassableLength / noOfPanels) - 1;

  let largerPanels = Math.floor(
    (glassableLength - panelLength * noOfPanels) / 2
  );

  let smallerPanels = noOfPanels - largerPanels;

  if (77 >= sideLength && sideLength >= 76) {
    smallerPanels = 1;
    panelLength = 72;
    largerPanels = 0;
    noOfPanels = 1;
  }

  return [panelLength, smallerPanels, largerPanels, noOfPanels];
}

let data = "";
for (let i = 14; i < 1201; i++) {
  let [panelLength, smallerPanels, largerPanels, noOfPanels] =
    glassCalculator(i);
  data =
    data +
    ` For ${i} inches -  ${panelLength}" x ${smallerPanels} ${
      largerPanels ? `, ${panelLength + 2}" x ${largerPanels}` : ""
    } = Total ${noOfPanels} ${noOfPanels === 1 ? `Panel` : `Panels`} \n `;
}

fs.writeFile("testresults.txt", data, (err) => {
  if (err) console.log(err);
  else {
    console.log("File written successfully\n");
    console.log("The written has the following contents:");
    console.log(fs.readFileSync("testresults.txt", "utf8"));
  }
});
