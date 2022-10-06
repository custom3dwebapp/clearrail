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

export function spigotCalculator(sideLength) {
  let gapLength =
    Math.floor(sideLength) % 2 === 0
      ? Math.ceil(sideLength / 72) + 1
      : Math.ceil(sideLength / 72) + 2;

  let noOfSpigots = Math.ceil((sideLength - gapLength) / 72) * 2;

  return noOfSpigots;
}

export default glassCalculator;
