function findGlassLengths(
  input: number,
  noOfPanels: number
): [number, number, number] {
  let appxPanelLen = (input - noOfPanels - 1) / noOfPanels;
  appxPanelLen = parseInt(String(appxPanelLen));
  appxPanelLen = appxPanelLen - (appxPanelLen % 2);

  const panelLength = parseInt(String(appxPanelLen));

  const smallerPanels = noOfPanels;
  const largerPanels = noOfPanels - smallerPanels;

  return [panelLength, smallerPanels, largerPanels];
}

export default function glassCalculator(
  sideLength: number
): [number, number, number, number] {
  let smallerPanels = 0;
  let panelLength = 14;
  let largerPanels = 0;
  let noOfPanels = 1;

  let input = parseInt(String(sideLength));

  if (input < 76) {
    input = input - (input % 2);
    panelLength = Math.min(input - 2, 72);
    smallerPanels = 1;
    largerPanels = 0;
    noOfPanels = 1;
    return [panelLength, smallerPanels, largerPanels, noOfPanels];
  }

  noOfPanels = 2;

  while (parseInt(String((input - noOfPanels - 1) / noOfPanels)) > 72) {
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
      avaiLen -
        smallerPanels * panelLength -
        largerPanels * (panelLength + 2) >
      1
    ) {
      smallerPanels = smallerPanels - 1;
      largerPanels = largerPanels + 1;
    }
  }

  return [panelLength, smallerPanels, largerPanels, noOfPanels];
}

export function formatPanelSizes(
  panelLength: number,
  smallerPanels: number,
  largerPanels: number
): string {
  return `${panelLength}" x ${smallerPanels}${
    largerPanels ? `, ${panelLength + 2}" x ${largerPanels}` : ""
  }`;
}

export function formatPanelSummary(
  panelLength: number,
  smallerPanels: number,
  largerPanels: number,
  noOfPanels: number
): string {
  const sizes = formatPanelSizes(panelLength, smallerPanels, largerPanels);
  return `${sizes} = Total ${noOfPanels} ${noOfPanels === 1 ? "Panel" : "Panels"}`;
}

export function spigotCalculator(sideLength: number): number {
  const gapLength =
    Math.floor(sideLength) % 2 === 0
      ? Math.ceil(sideLength / 72) + 1
      : Math.ceil(sideLength / 72) + 2;

  const noOfSpigots = Math.ceil((sideLength - gapLength) / 72) * 2;

  return noOfSpigots;
}
