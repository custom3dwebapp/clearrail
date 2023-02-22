function findGlassLengths(input, noOfPanels) {
  let totalGap = noOfPanels + 1;
  let appxPanelLen = (input - totalGap) / noOfPanels;

  //approximate the panel length to even whole number
  appxPanelLen = parseInt(appxPanelLen);

  //if the panel length is odd, reduce it by 1
  appxPanelLen = appxPanelLen - (appxPanelLen % 2);


  let panelLength = parseInt(appxPanelLen);

  let smallerPanels = noOfPanels;
  let largerPanels = 0;

  //rough calculation where the panel length only have smaller panel
  return [panelLength, smallerPanels, largerPanels];
}

function glassCalculator(sideLength) {
  let smallerPanels = 0;
  let panelLength = 14;
  let largerPanels = 0;
  let noOfPanels = 1;
  console.log('inputted side length: ', sideLength)

  //convert the side to even whole number
  let input = parseInt(sideLength);
  console.log('input: ', input)

  if (input < 76) {
    input = input - (input % 2);
    panelLength = Math.min(input - 2, 72);
    smallerPanels = 1;
    largerPanels = 0;
    noOfPanels = 1;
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
  //optimize the panel length for available length

  if (panelLength + 2 > 72 && avaiLen - smallerPanels * panelLength > 1) {
    noOfPanels = noOfPanels + 1;
    [panelLength, smallerPanels, largerPanels] = findGlassLengths(
      input,
      noOfPanels
    );
    avaiLen = input - noOfPanels - 1;
  }

  //if bigger panel is samller or equal to 72, add one more bigger panel
  if (panelLength + 2 <= 72) {
    while (
      avaiLen - smallerPanels * panelLength - largerPanels * (panelLength + 2) >
      1
    ) {
      smallerPanels = smallerPanels - 1;
      largerPanels = largerPanels + 1;
    }
  }

  return [panelLength, smallerPanels, largerPanels, noOfPanels];
}

export function spigotCalculator(sideLength) {
  let gapLength =
    Math.floor(sideLength) % 2 === 0
      ? Math.ceil(sideLength / 72) + 1
      : Math.ceil(sideLength / 72) + 2;

  let noOfSpigots = Math.ceil((sideLength - gapLength) / 72) * 2;

  return noOfSpigots;
}

export default glassCalculator;
