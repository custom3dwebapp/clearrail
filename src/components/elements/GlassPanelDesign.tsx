interface PanelProps {
  panelLength: number;
  type: "smaller" | "larger";
}

function Panel({ panelLength, type }: PanelProps) {
  return (
    <div
      className="relative mx-2 my-4 h-12 bg-gradient-to-r from-cyan-100 to-cyan-300"
      style={{ width: `${panelLength * 2}px` }}
    >
      <div className="text-center pt-2 text-sm">
        {type === "smaller" ? panelLength : panelLength + 2}&quot;
      </div>
      <div
        className="flex justify-between top-8 py-2 px-1 absolute"
        style={{ width: `${panelLength * 2}px` }}
      >
        <div className="w-1 h-3 bg-gray-400"></div>
        <div className="w-1 h-3 bg-gray-400"></div>
      </div>
    </div>
  );
}

interface GlassPanelDesignProps {
  panelDetails: [number, number, number, number];
}

export default function GlassPanelDesign({
  panelDetails,
}: GlassPanelDesignProps) {
  const [panelLength, smallerPanels, largerPanels] = panelDetails;
  return (
    <div className="flex flex-wrap">
      {Array.from({ length: smallerPanels }).map((_, number) => (
        <div key={`SmallPanel-${number}`}>
          <Panel panelLength={panelLength} type="smaller" />
        </div>
      ))}

      {Array.from({ length: largerPanels }).map((_, number) => (
        <div key={`LargePanel-${number}`}>
          <Panel panelLength={panelLength} type="larger" />
        </div>
      ))}
    </div>
  );
}
