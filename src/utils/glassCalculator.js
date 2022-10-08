function findGlassLengths(input, noOfPanels) {
  let appxPanelLen = (input - noOfPanels - 1) / noOfPanels;
  appxPanelLen = parseInt(appxPanelLen);
  appxPanelLen = appxPanelLen - (appxPanelLen % 2);

  let panelLength = parseInt(appxPanelLen);

  let smallerPanels = noOfPanels;
  let largerPanels = noOfPanels - smallerPanels;

  return [panelLength, smallerPanels, largerPanels];
}

function glassCalculator(sideLength) {
  let smallerPanels = 0;
  let panelLength = 14;
  let largerPanels = 0;
  let noOfPanels = 1;

  //convert the side to even whole number
  let input = parseInt(sideLength);

  if (input < 77) {
    input = input - (input % 2);
    panelLength = Math.min(input - 2, 72);
    smallerPanels = 1;
    largerPanels = 0;
    noOfPanels = 1;
    // console.log("from 1", panelLength, smallerPanels, largerPanels, noOfPanels);
    return [panelLength, smallerPanels, largerPanels, noOfPanels];
  }

  noOfPanels = 2;

  while (parseInt((input - noOfPanels - 1) / noOfPanels) > 72) {
    noOfPanels = noOfPanels + 1;
  }

  [panelLength, smallerPanels, largerPanels] = findGlassLengths(
    input,
    noOfPanels
  );
  let avaiLen = input - noOfPanels - 1;

  if (panelLength + 2 > 72 && avaiLen - smallerPanels * panelLength > 1) {
    noOfPanels = noOfPanels + 1;
    [panelLength, smallerPanels, largerPanels] = findGlassLengths(
      input,
      noOfPanels
    );
    avaiLen = input - noOfPanels - 1;
  }

  if (panelLength + 2 <= 72) {
    while (
      avaiLen - smallerPanels * panelLength - largerPanels * (panelLength + 2) >
      1
    ) {
      smallerPanels = smallerPanels - 1;
      largerPanels = largerPanels + 1;
    }
  }

  // console.log("from 2", panelLength, smallerPanels, largerPanels, noOfPanels);
  return [panelLength, smallerPanels, largerPanels, noOfPanels];
}

// function glassCalculator(sideLength) {
//   let gapLength =
//     Math.floor(sideLength) % 2 === 0
//       ? Math.floor((sideLength - 2.01) / 72) + 2
//       : Math.floor((sideLength - 3.01) / 72) + 3;

//   let glassableLength = sideLength - gapLength;

//   let noOfPanels = Math.ceil((sideLength - gapLength) / 72);

//   let panelLength =
//     Math.floor(glassableLength / noOfPanels) % 2 === 0
//       ? Math.floor(glassableLength / noOfPanels)
//       : Math.floor(glassableLength / noOfPanels) - 1;

//   let largerPanels = Math.floor(
//     (glassableLength - panelLength * noOfPanels) / 2
//   );

//   let smallerPanels = noOfPanels - largerPanels;

//   if (77 >= sideLength && sideLength >= 76) {
//     smallerPanels = 1;
//     panelLength = 72;
//     largerPanels = 0;
//     noOfPanels = 1;
//   }

//   return [panelLength, smallerPanels, largerPanels, noOfPanels];
// }

export function spigotCalculator(sideLength) {
  let gapLength =
    Math.floor(sideLength) % 2 === 0
      ? Math.ceil(sideLength / 72) + 1
      : Math.ceil(sideLength / 72) + 2;

  let noOfSpigots = Math.ceil((sideLength - gapLength) / 72) * 2;

  return noOfSpigots;
}

export default glassCalculator;
