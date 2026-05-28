"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useSceneStore } from "./elements/SceneContext";
import {
  useEmployeeEntry,
  useUpdateEmployeeEntry,
  useCreateEmployeeEntry,
} from "@/lib/convexUtil";
import type { Id } from "../../../../convex/_generated/dataModel";
import {
  SidesLength,
  Angles,
  DistanceOfGlass,
  GlassPanelHeight,
  SpigotsAndScrew,
} from "./elements/ConfigSections";
import ConnectorPicker from "./elements/ConnectorPicker";
import Quote from "./elements/Quote";
import DashboardHeader from "../elements/DashboardHeader";
import AnnotationOverlay from "./elements/AnnotationOverlay";
import {
  type Annotation,
  type ArrowAnnotation,
  type TextAnnotation,
  newId,
} from "./elements/annotations";
import type { Pricing } from "@/lib/pricing";
import {
  computeQuoteBreakdown,
  computeQuoteGrandTotal,
} from "@/lib/quoteTotal";
import { formatPanelSizes } from "@/utils/glassCalculator";
import {
  type ConnectorData,
  type ConnectorSelection,
  EMPTY_CONNECTOR_SELECTION,
} from "@/lib/connectors";
import {
  ImagePlus,
  Type,
  FileCheck,
  Save,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import NewQuoteDialog, {
  type CustomerDraft,
} from "../elements/NewQuoteDialog";

function ReadOnlyGeometrySummary({
  sidesCount,
  angles,
  distanceFromGP,
  isglassHeight42,
}: {
  sidesCount: number;
  angles: number[];
  distanceFromGP: number;
  isglassHeight42: boolean;
}) {
  const distanceLabel =
    distanceFromGP === 0 ? "Center Line" : "Standard Wood Deck";
  const heightLabel = isglassHeight42 ? '42"' : '36"';
  const anglesLabel =
    angles.length > 0
      ? angles.map((a) => `${a}°`).join(", ")
      : "—";

  const rows: { label: string; value: string }[] = [
    { label: "Sides", value: String(sidesCount || "—") },
    { label: "Angles", value: anglesLabel },
    { label: "Distance", value: distanceLabel },
    { label: "Panel height", value: heightLabel },
  ];

  return (
    <div className="py-5 flex flex-col gap-2 border-b border-[#DBDBDB]">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-baseline text-sm"
        >
          <span className="w-28 shrink-0 text-gray-500">{row.label}</span>
          <span className="font-medium text-gray-900">{row.value}</span>
        </div>
      ))}
    </div>
  );
}

const ThreeScene = dynamic(() => import("./elements/ThreeScene"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#f1f5f9",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <p style={{ color: "#666" }}>Loading 3D Canvas...</p>
    </div>
  ),
});

export default function CanvasConfigurator({
  pricing,
  connectors,
  entryId,
}: {
  pricing: Pricing;
  connectors: ConnectorData;
  entryId?: Id<"employeeCalculatorEntries">;
}) {
  const [show, setShow] = useState(true);
  const [email, setEmail] = useState("");
  const [emailValidMessage, setEmailValidMessage] = useState("");
  const [incompleteFormPrompt, setIncompleteFormPrompt] = useState("");
  const [incompleteSidesPrompt, setIncompleteSidesPrompt] = useState("");
  const [blackMattOption, setBlackMattOption] = useState(false);
  const [screwType, setScrewType] = useState(false);
  const [connectorSelection, setConnectorSelection] = useState<ConnectorSelection>(
    EMPTY_CONNECTOR_SELECTION
  );
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfCustomerPromptOpen, setPdfCustomerPromptOpen] = useState(false);

  // Wraps the three.js canvas + annotation overlay so html2canvas can
  // snapshot both together (toolbars inside are marked with
  // data-html2canvas-ignore).
  const sceneContainerRef = useRef<HTMLDivElement>(null);

  const {
    numberOfSides,
    setNumberOfSides,
    sidesLength,
    setSidesLength,
    northAngles,
    setNorthAngles,
    threeScene,
    isUnitFt,
    setIsUnitFt,
    canChangeUnit,
    setCanChangeUnit,
    distanceFromGP,
    setDistanceFromGP,
    isFormEnabled,
    setIsFormEnabled,
    isglassHeight42,
    setIsGlassHeight42,
  } = useSceneStore();

  // === Load/save persistence ===
  // Lazy-create model: entry is only created in the database when the user
  // clicks "Create Drawing". Until then, currentEntryId is undefined and no
  // hydration or save happens. After creation we update the URL via
  // history.replaceState so the page doesn't unmount.
  const [currentEntryId, setCurrentEntryId] = useState(entryId);

  // Read customer details from URL query params (passed in from the
  // "New Quote" dialog). Captured once at mount; persisted only when we
  // actually create the entry. Subsequent navigations rewrite the URL to
  // /{entryId} so this stays in sync.
  const [pendingCustomer] = useState<{
    name?: string;
    phone?: string;
    email?: string;
    address?: {
      street?: string;
      apartment?: string;
      city?: string;
      province?: string;
      postalCode?: string;
    };
  }>(() => {
    if (typeof window === "undefined") return {};
    const p = new URLSearchParams(window.location.search);
    const get = (k: string) => p.get(k) || undefined;
    const address = {
      street: get("street"),
      apartment: get("apartment"),
      city: get("city"),
      province: get("province"),
      postalCode: get("postalCode"),
    };
    const hasAddress = Object.values(address).some(Boolean);
    return {
      name: get("customerName"),
      phone: get("customerPhone"),
      email: get("customerEmail"),
      address: hasAddress ? address : undefined,
    };
  });
  const entry = useEmployeeEntry(currentEntryId);
  const updateEntry = useUpdateEmployeeEntry();
  const createEntry = useCreateEmployeeEntry();
  const [hydrated, setHydrated] = useState(!entryId);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Apply the saved drawingData to threeScene once both the entry and the
  // 3D scene are ready. We track the threeScene instance so that when the
  // scene is recreated (hot reload, remount) the restore re-runs against
  // the new instance instead of leaving it blank.
  // generateDrawingWithJson only restores the polygon outline; we then call
  // generateFinalDrawing to re-render the glass panels / spigots / labels.
  const lastAppliedSceneRef = useRef<unknown>(null);
  useEffect(() => {
    if (!entry || !threeScene) return;
    if (lastAppliedSceneRef.current === threeScene) return;
    if (entry.drawingData) {
      try {
        // Reset measure + drawing flag before loading. The scene is
        // constructed with shouldDraw=true and measure=null, but the
        // mouse-move handler will *also* lazily create measure with a
        // stray cursor point if the user's pointer is over the canvas
        // when the page loads. If that happens before this effect runs,
        // generateDrawingWithJson sees measure!=null, skips its init,
        // and appends the saved points on top of the cursor point —
        // producing a phantom side on reload. Force a clean slate here.
        threeScene.shouldDraw = false;
        threeScene.measure = null;

        // skipTrim=true so the loader doesn't strip the last marker (our
        // saved data is the final state, not a mid-draw snapshot).
        threeScene.generateDrawingWithJson(entry.drawingData, true);
        // Single source of truth for the unit: entry.isUnitFt (saved
        // write-once at create time). generateDrawingWithJson initializes
        // measure.unit from jsonData.unit and an onIsUnitFt closure that
        // was captured at scene-construction time (before hydration), so
        // it can land on the wrong unit even when entry.isUnitFt is right.
        // Force the canonical unit here before final-drawing render.
        if (threeScene.measure) {
          threeScene.measure.unit = entry.isUnitFt ? "ft" : "in";
        }
        // generateDrawingWithJson with skipTrim=true won't push form state
        // back; our hydration effect already set the form correctly.
        if (entry.drawingGenerated) {
          threeScene.generateFinalDrawing(entry.distanceFromGP);
        }
      } catch (err) {
        console.error("Failed to restore drawing:", err);
      }
    }
    lastAppliedSceneRef.current = threeScene;
  }, [entry, threeScene]);

  // Hydrate state once when entry first loads
  useEffect(() => {
    if (!currentEntryId || hydrated) return;
    if (!entry) return;
    setNumberOfSides(entry.numberOfSides);
    setSidesLength(entry.sidesLength);
    setNorthAngles(entry.northAngles);
    setIsUnitFt(entry.isUnitFt);
    setIsGlassHeight42(entry.isglassHeight42);
    setDistanceFromGP(entry.distanceFromGP);
    setEmail(entry.email);
    setBlackMattOption(entry.blackMattOption);
    setScrewType(entry.screwType);
    setConnectorSelection(entry.connectorSelection ?? EMPTY_CONNECTOR_SELECTION);
    setAnnotations(Array.isArray(entry.annotations) ? entry.annotations : []);
    setIsFormEnabled(!entry.drawingGenerated);
    // show=true means form view, show=false means quote view
    setShow(!entry.quoteGenerated);
    setHydrated(true);
  }, [entry, currentEntryId, hydrated, setNumberOfSides, setSidesLength, setNorthAngles, setIsUnitFt, setIsGlassHeight42, setDistanceFromGP, setIsFormEnabled]);

  // Debounced save for *mutable* fields only.
  //
  // Geometry (numberOfSides, sidesLength, northAngles, isUnitFt,
  // isglassHeight42, distanceFromGP, drawingData) is write-once — it is
  // persisted when onClickGenerateDrawing creates the entry and never
  // touched again. Re-sending it on every keystroke was overwriting the
  // canonical snapshot and corrupting the rendered drawing on reload.
  //
  // Only runs once an entry exists. The previous "create on the fly"
  // fallback was removed for the same reason: create happens exactly
  // once, in the click handler.
  useEffect(() => {
    if (!hydrated) return;
    if (!currentEntryId) return;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(async () => {
      try {
        const quoteGenerated = !show;
        let quoteTotalPatch: Record<string, number> = {};
        if (quoteGenerated && threeScene?.measure) {
          const lengths = threeScene.measure.sidesLengthforQuote ?? [];
          if (lengths.length > 0) {
            quoteTotalPatch = {
              quoteTotal: computeQuoteGrandTotal({
                pricing,
                lengthOfSidesArray: lengths,
                blackMatt: blackMattOption,
                concreteScrew: screwType,
                isglassHeight42,
                connectorSelection,
              }),
            };
          }
        }
        await updateEntry({
          id: currentEntryId,
          patch: {
            email,
            blackMattOption,
            screwType,
            connectorSelection,
            annotations,
            quoteGenerated,
            ...quoteTotalPatch,
          },
        });
      } catch (err) {
        console.error("Save failed:", err);
      }
    }, 600);
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    hydrated,
    currentEntryId,
    show,
    email,
    blackMattOption,
    screwType,
    connectorSelection,
    annotations,
    isglassHeight42,
  ]);

  const setUnit = (wantFt: boolean) => {
    if (isUnitFt === wantFt) return;
    if (!canChangeUnit) return;
    if (!threeScene?.measure) return;
    if (!isFormEnabled) return;
    threeScene.measure.updateUnit(wantFt);
    setIsUnitFt(wantFt);
  };

  const unitDisabled =
    !canChangeUnit || !threeScene?.measure || !isFormEnabled;

  // Shift-skipped edges are excluded from sidesLength (see DrawTool.update),
  // so sidesLength.length can be < numberOfSides legitimately. Only require
  // that the user has filled in every visible side input.
  const canCreateDrawing =
    numberOfSides > 0 &&
    sidesLength.length > 0 &&
    !sidesLength.some(
      (l) => l === undefined || l === null || (l as unknown as string) === ""
    );

  // Compute a sensible world position for a new annotation: the current
  // ground-plane point the camera is looking at (roughly the canvas center).
  const currentWorldCenter = (): { x: number; y: number; z: number } => {
    if (!threeScene) return { x: 0, y: 0, z: 0 };
    return {
      x: threeScene.camera.position.x,
      y: 0,
      z: threeScene.camera.position.z,
    };
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const src = reader.result;
      if (typeof src !== "string") return;
      const id = newId();
      setAnnotations((prev) => [
        ...prev,
        {
          id,
          kind: "image",
          src,
          anchor: currentWorldCenter(),
          width: 240,
          height: 240,
          rotation: 0,
        },
      ]);
      setSelectedAnnotationId(id);
    };
    reader.onerror = (err) => {
      console.error("[image-upload] FileReader error", err);
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  // const onClickRestart = () => {
  //   if (threeScene === null) return;
  //   if (threeScene.measure === null) return;
  //   setCanChangeUnit(false);
  //   setIsUnitFt(true);
  //   setIsFormEnabled(true);
  //   setAnnotations([]);
  //   setSelectedAnnotationId(null);
  //   threeScene.restartCanvas(isUnitFt);

  //   // Return the sidebar to the form view (not the quote view) and clear
  //   // the quote-related inputs and any validation prompts.
  //   setShow(true);
  //   setEmail("");
  //   setEmailValidMessage("");
  //   setIncompleteFormPrompt("");
  //   setIncompleteSidesPrompt("");

  //   // Reset the right-sidebar form's local state.
  //   setBlackMattOption(false);
  //   setScrewType(false);
  //   setConnectorSelection(EMPTY_CONNECTOR_SELECTION);

  //   // Reset the shared store fields driving the form + quote.
  //   setNumberOfSides(0);
  //   setSidesLength([]);
  //   setNorthAngles([]);
  //   setDistanceFromGP(-2.25);
  //   setIsGlassHeight42(true);
  // };

  const addTextAnnotation = () => {
    const id = newId();
    const center = currentWorldCenter();
    const ann: TextAnnotation = {
      id,
      kind: "text",
      anchor: center,
      text: "",
      width: 320,
      height: 40,
      rotation: 0,
      fontSize: 16,
    };
    setAnnotations((prev) => [...prev, ann]);
    setSelectedAnnotationId(id);
    // Focus the editor on the next paint
    setTimeout(() => {
      document
        .querySelector<HTMLElement>(`[data-ann="${id}"] [contenteditable]`)
        ?.focus();
    }, 0);
  };

  const addArrowAnnotation = () => {
    if (!threeScene) return;
    const center = currentWorldCenter();
    // Default: 12-foot horizontal arrow centered on camera target
    const id = newId();
    const ann: ArrowAnnotation = {
      id,
      kind: "arrow",
      from: { x: center.x - 6, y: 0, z: center.z },
      to: { x: center.x + 6, y: 0, z: center.z },
    };
    setAnnotations((prev) => [...prev, ann]);
    setSelectedAnnotationId(id);
  };

  const onClickGenerateDrawing = async () => {
    if (threeScene === null) return;
    if (threeScene.measure === null) return;
    setIsFormEnabled(false);

    // Finalize the polygon before snapshotting. While shouldDraw is true the
    // last entry in measure.points is a cursor-preview marker (the one that
    // follows the mouse between clicks). Right-click would normally strip it,
    // but if the user clicks "Create Drawing" without right-clicking first
    // the preview gets baked into the saved drawingData and shows up on
    // reload as a phantom side. Mirror the right-click finalize here.
    if (threeScene.shouldDraw) {
      threeScene.measure.removeMarker(threeScene.measure.points.length - 1);
      threeScene.shouldDraw = false;
    }

    threeScene.generateFinalDrawing(distanceFromGP);

    // First-time generate creates the DB entry and starts the auto-save loop.
    if (!currentEntryId) {
      try {
        // Only persist drawingData when measure actually has a polygon
        // (>1 point); otherwise we'd save garbage and overwrite good data
        // on subsequent saves.
        const rawData = threeScene.getDrawingData(distanceFromGP);
        const drawingData =
          rawData?.points && rawData.points.length > 1 ? rawData : undefined;
        const newId = await createEntry({
          numberOfSides,
          sidesLength,
          northAngles,
          isUnitFt,
          isglassHeight42,
          distanceFromGP,
          email,
          blackMattOption,
          screwType,
          connectorSelection,
          annotations,
          drawingGenerated: true,
          drawingData,
          quoteGenerated: !show,
          customerName: pendingCustomer.name,
          customerPhone: pendingCustomer.phone,
          customerEmail: pendingCustomer.email,
          customerAddress: pendingCustomer.address,
        });
        setCurrentEntryId(newId);
        setHydrated(true);
        // Mark this scene as already-applied so the apply effect (which will
        // run when the new entry loads from Convex) doesn't try to re-add
        // markers on top of the ones the user already drew.
        lastAppliedSceneRef.current = threeScene;
        window.history.replaceState(
          null,
          "",
          `/dashboard/employee-calculator/${newId}`,
        );
      } catch (err) {
        console.error("Failed to create entry:", err);
        alert(
          `Failed to save drawing:\n${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }
  };

  const onClickDownloadDrawing = () => {
    if (threeScene === null) return;
    if (threeScene.measure === null) return;
    setIsFormEnabled(false);
    threeScene.generateFinalDrawing(distanceFromGP);
    threeScene.downloadDrawing(distanceFromGP);
  };

  // Trim uniform-color borders around the captured scene so the PDF shows
  // the drawing filling the frame. Samples the four corners to identify the
  // background color, then shrinks the bbox to the first row/col on each
  // side that differs from it.
  const cropToContent = (source: HTMLCanvasElement): string => {
    const ctx = source.getContext("2d");
    if (!ctx) return source.toDataURL("image/png");
    const { width: w, height: h } = source;
    if (w === 0 || h === 0) return source.toDataURL("image/png");
    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;

    const sample = (x: number, y: number) => {
      const i = (y * w + x) * 4;
      return [data[i], data[i + 1], data[i + 2]] as const;
    };
    const avg = (pts: (readonly [number, number, number])[]) => {
      const s = pts.reduce(
        (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]] as const,
        [0, 0, 0] as const
      );
      return [s[0] / pts.length, s[1] / pts.length, s[2] / pts.length] as const;
    };
    const [bgR, bgG, bgB] = avg([
      sample(0, 0),
      sample(w - 1, 0),
      sample(0, h - 1),
      sample(w - 1, h - 1),
    ]);
    const tol = 14;
    const isBg = (r: number, g: number, b: number) =>
      Math.abs(r - bgR) <= tol &&
      Math.abs(g - bgG) <= tol &&
      Math.abs(b - bgB) <= tol;

    let top = 0;
    let bottom = h - 1;
    let left = 0;
    let right = w - 1;

    const rowHasContent = (y: number) => {
      const base = y * w * 4;
      for (let x = 0; x < w; x++) {
        const i = base + x * 4;
        if (!isBg(data[i], data[i + 1], data[i + 2])) return true;
      }
      return false;
    };
    const colHasContent = (x: number) => {
      for (let y = 0; y < h; y++) {
        const i = (y * w + x) * 4;
        if (!isBg(data[i], data[i + 1], data[i + 2])) return true;
      }
      return false;
    };

    while (top < bottom && !rowHasContent(top)) top++;
    while (bottom > top && !rowHasContent(bottom)) bottom--;
    while (left < right && !colHasContent(left)) left++;
    while (right > left && !colHasContent(right)) right--;

    // Fallback: content not found — return the full image.
    if (top >= bottom || left >= right) return source.toDataURL("image/png");

    const pad = 24;
    top = Math.max(0, top - pad);
    bottom = Math.min(h - 1, bottom + pad);
    left = Math.max(0, left - pad);
    right = Math.min(w - 1, right + pad);

    const cw = right - left + 1;
    const ch = bottom - top + 1;
    const out = document.createElement("canvas");
    out.width = cw;
    out.height = ch;
    const octx = out.getContext("2d");
    if (!octx) return source.toDataURL("image/png");
    octx.drawImage(source, -left, -top);
    return out.toDataURL("image/png");
  };

  const formatInches = (inches: number): string => {
    const rounded = Math.round(inches * 8) / 8;
    const whole = Math.floor(rounded);
    const eighths = Math.round((rounded - whole) * 8);
    if (eighths === 0) return `${whole}"`;
    if (eighths === 8) return `${whole + 1}"`;
    let num = eighths;
    let den = 8;
    while (num % 2 === 0 && den % 2 === 0) {
      num /= 2;
      den /= 2;
    }
    return `${whole}-${num}/${den}"`;
  };

  const formatDate = (d: Date) =>
    d.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

  const handlePdfCustomerSubmit = async (draft: CustomerDraft) => {
    setPdfCustomerPromptOpen(false);

    const addressParts: PdfCustomerOverride["address"] = {
      street: draft.street || undefined,
      apartment: draft.apartment || undefined,
      city: draft.city || undefined,
      province: draft.province || undefined,
      postalCode: draft.postalCode || undefined,
    };
    const hasAddress = Object.values(addressParts).some(Boolean);

    const override: PdfCustomerOverride = {
      name: draft.name || undefined,
      phone: draft.phone || undefined,
      email: draft.email || undefined,
      address: hasAddress ? addressParts : undefined,
    };

    const anyFilled = Boolean(
      override.name || override.phone || override.email || override.address,
    );

    // Persist whatever the user filled in. Customer fields are part of the
    // mutable patch, so this is a normal update — no impact on the locked
    // geometry.
    if (anyFilled && currentEntryId) {
      try {
        await updateEntry({
          id: currentEntryId,
          patch: {
            customerName: override.name,
            customerPhone: override.phone,
            customerEmail: override.email,
            customerAddress: override.address,
          },
        });
      } catch (err) {
        console.error("Failed to save customer info:", err);
      }
    }

    // Always generate the PDF — even if the user clicked Skip — so the
    // download still works. Passing an override object (even an empty one)
    // is also how we tell onClickDownloadPdf "don't re-open the prompt".
    await onClickDownloadPdf(override);
  };

  type PdfCustomerOverride = {
    name?: string;
    phone?: string;
    email?: string;
    address?: {
      street?: string;
      apartment?: string;
      city?: string;
      province?: string;
      postalCode?: string;
    };
  };

  // If the entry has no customer name yet, open the same dialog used on
  // "New Quote" so the user can fill in the bill-to before the PDF is
  // generated. The dialog handler will save the values to Convex and then
  // call this again with the typed values as an override (so the PDF uses
  // them without waiting for the reactive query to refresh).
  const onClickDownloadPdf = async (
    customerOverride?: PdfCustomerOverride,
  ) => {
    if (!threeScene?.measure) return;
    const lengthOfSidesArray = threeScene.measure.sidesLengthforQuote ?? [];
    if (lengthOfSidesArray.length === 0) return;

    if (!customerOverride && !entry?.customerName) {
      setPdfCustomerPromptOpen(true);
      return;
    }

    setIsGeneratingPdf(true);
    try {
      const [
        { default: html2canvas },
        { pdf },
        { QuotePdfDocument },
      ] = await Promise.all([
        import("html2canvas"),
        import("@react-pdf/renderer"),
        import("./elements/QuotePdfDocument"),
      ]);

      // Snapshot scene + annotations. Toolbars opt out via
      // data-html2canvas-ignore.
      let sceneImage: string | undefined;
      if (sceneContainerRef.current) {
        // The drawing is a live WebGL canvas; html2canvas only copies its
        // existing bitmap, so we first re-render the scene at a high pixel
        // ratio to give the geometry and dimension text real extra detail
        // (crisp/vector-like), then capture at a matching scale. The on-page
        // size is unchanged — only the source resolution increases.
        const EXPORT_PIXEL_RATIO = 4;
        threeScene.setExportPixelRatio(EXPORT_PIXEL_RATIO);
        try {
          const canvas = await html2canvas(sceneContainerRef.current, {
            backgroundColor: "#ffffff",
            scale: EXPORT_PIXEL_RATIO,
            useCORS: true,
            logging: false,
            // Force the container's slate tint to white in the cloned DOM so
            // the crop trims to a seamlessly-white backdrop that blends with
            // the PDF page.
            onclone: (_doc, element) => {
              (element as HTMLElement).style.background = "#ffffff";
            },
          });
          sceneImage = cropToContent(canvas);
        } finally {
          threeScene.restorePixelRatio();
        }
      }

      // react-pdf only supports JPG/PNG, so convert the AVIF logo to a
      // PNG data URL through an offscreen canvas.
      let logoImage: string | undefined;
      try {
        logoImage = await new Promise<string>((resolve, reject) => {
          const img = new window.Image();
          img.crossOrigin = "anonymous";
          img.onload = () => {
            const c = document.createElement("canvas");
            c.width = img.naturalWidth;
            c.height = img.naturalHeight;
            const ctx = c.getContext("2d");
            if (!ctx) return reject(new Error("no 2d context"));
            ctx.drawImage(img, 0, 0);
            resolve(c.toDataURL("image/png"));
          };
          img.onerror = () => reject(new Error("logo load failed"));
          img.src = "/images/Clearrail logo 66ccfc (1).avif";
        });
      } catch (err) {
        console.warn("[pdf] logo conversion failed, falling back to text", err);
      }

      const isBlackMatt = blackMattOption;
      const isConcrete = screwType;
      const breakdown = computeQuoteBreakdown({
        pricing,
        lengthOfSidesArray,
        blackMatt: isBlackMatt,
        concreteScrew: isConcrete,
        isglassHeight42,
        connectorSelection,
      });
      const {
        perSide,
        totalPanelCost,
        totalSpigotCost,
        totalFastnerCost,
        totalPanelNumbers,
        connectorCostTotal,
        subtotal,
        tax,
        grandTotal,
      } = breakdown;
      const {
        totalQuantity: connectorQuantityTotal,
        items: connectorItems,
        finishName: connectorFinishName,
      } = connectorSelection;

      type PdfSide = {
        label: string;
        total: number;
        items: {
          kind: "panels" | "spigots" | "fasteners";
          name: string;
          detail?: string;
          quantity: number;
          total: number;
        }[];
      };
      const sides: PdfSide[] = perSide.map((s, i) => ({
        label: `Side ${i + 1} · ${formatInches(s.sideLen)}`,
        total: s.sideTotal,
        items: [
          {
            kind: "panels" as const,
            name: "Glass Panels",
            detail: formatPanelSizes(
              s.panelLength,
              s.smallerPanels,
              s.largerPanels,
            ),
            quantity: s.numberOfPanels,
            total: s.panelCost,
          },
          {
            kind: "spigots" as const,
            name: "Spigots",
            detail: isBlackMatt ? "Black matt finish" : "Satin finish",
            quantity: s.numberOfSpigots,
            total: s.spigotCost,
          },
          {
            kind: "fasteners" as const,
            name: "Fasteners",
            detail: isConcrete
              ? "Caliburn concrete screws"
              : "GRK wood structural",
            quantity: s.numberOfFasteners,
            total: s.fastenerCost,
          },
        ],
      }));

      type TotalsRow = {
        kind: "panels" | "spigots" | "fasteners" | "connectors";
        name: string;
        detail?: string;
        quantity: number;
        total: number;
        extraLines?: string[];
      };
      const totals: TotalsRow[] = [
        {
          kind: "panels",
          name: "Glass Panels",
          quantity: totalPanelNumbers,
          total: totalPanelCost,
        },
        {
          kind: "spigots",
          name: "Spigots",
          detail: isBlackMatt ? "Black matt finish" : "Satin finish",
          quantity: totalPanelNumbers * 2,
          total: totalSpigotCost,
        },
        {
          kind: "fasteners",
          name: "Fasteners",
          detail: isConcrete
            ? "Caliburn concrete screws"
            : "GRK Wood structural screws",
          quantity: totalPanelNumbers * 8,
          total: totalFastnerCost,
        },
      ];
      if (connectorItems.length > 0) {
        totals.push({
          kind: "connectors",
          name: "Connectors",
          detail: connectorFinishName,
          quantity: connectorQuantityTotal,
          total: connectorCostTotal,
          extraLines: connectorItems.map(
            (it) =>
              `${it.optionName} × ${it.quantity} ($${(
                it.quantity * it.unitPrice
              ).toFixed(2)})`
          ),
        });
      }

      const today = new Date();
      const validUntil = new Date(today);
      validUntil.setDate(validUntil.getDate() + 30);
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const dd = String(today.getDate()).padStart(2, "0");

      // Prefer the override (typed into the just-shown dialog) > the saved
      // entry > URL params. Lets the PDF reflect the latest info without
      // waiting for the Convex reactive query to refresh.
      const customer = {
        name:
          customerOverride?.name ?? entry?.customerName ?? pendingCustomer.name,
        phone:
          customerOverride?.phone ??
          entry?.customerPhone ??
          pendingCustomer.phone,
        email:
          customerOverride?.email ??
          entry?.customerEmail ??
          pendingCustomer.email,
        address:
          customerOverride?.address ??
          entry?.customerAddress ??
          pendingCustomer.address,
      };
      const data = {
        quoteNumber: `CR-${today.getFullYear()}-${mm}${dd}`,
        date: formatDate(today),
        validUntil: formatDate(validUntil),
        projectTitle: `Glass Railing – ${sides.length} ${
          sides.length === 1 ? "Side" : "Sides"
        }`,
        projectDetail: `${isBlackMatt ? "Black matt" : "Satin"} finish hardware · ${totalPanelNumbers} panels`,
        sideSummary: sides.map((_s, i) => ({
          label: `Side ${i + 1}`,
          length: formatInches(lengthOfSidesArray[i][0]),
        })),
        sides,
        totals,
        subtotal,
        tax,
        grandTotal,
        sceneImage,
        customer,
        logoImage,
      };

      const blob = await pdf(<QuotePdfDocument data={data} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${data.quoteNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("[pdf] generation failed", err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // const onClickUploadDrawing = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   if (!threeScene?.shouldDraw) return;
  //   const file = event.target.files?.[0];
  //   if (!file) return;
  //   const reader = new FileReader();
  //   reader.onload = function (e) {
  //     const contents = e.target?.result as string;
  //     const jsonData = JSON.parse(contents);
  //     threeScene.generateDrawingWithJson(jsonData);
  //     setIsFormEnabled(false);
  //   };
  //   reader.readAsText(file);
  //   event.target.value = "";
  // };

  const nextButton = () => {
    if (isFormEnabled) {
      onClickGenerateDrawing();
    }

    const sidesLengthInInches = threeScene?.measure?.sidesLengthforQuote;

    if (show) {
      if (numberOfSides <= 0 || !numberOfSides) {
        setIncompleteSidesPrompt(
          "Please make sure number of all sides greater than 0"
        );
        return;
      } else if (sidesLength.includes(undefined as any)) {
        setIncompleteSidesPrompt(
          "Please fill in correct length for all sides !"
        );
        return;
      } else if (sidesLengthInInches && !sidesLengthInInches.every((e: any) => e[0] >= 10)) {
        setIncompleteSidesPrompt(
          "Please make sure all sides are greater or equal to 10 inches in value"
        );
        return;
      } else {
        setIncompleteSidesPrompt("");
        setIncompleteFormPrompt("");
        setShow(!show);
      }
    } else {
      const emailValidation = String(email)
        .toLowerCase()
        .match(
          /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        );

      if (emailValidation === null) {
        setEmailValidMessage("Please enter a correct email address");
        return;
      } else {
        setEmailValidMessage("");
      }
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <NewQuoteDialog
        open={pdfCustomerPromptOpen}
        onClose={() => setPdfCustomerPromptOpen(false)}
        onProceed={handlePdfCustomerSubmit}
      />
      <DashboardHeader />
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <div
          ref={sceneContainerRef}
          className="relative flex-1 bg-slate-200 border-2 overflow-hidden"
        >
          <ThreeScene />

          {threeScene && (
            <AnnotationOverlay
              threeScene={threeScene}
              annotations={annotations}
              setAnnotations={setAnnotations}
              selectedId={selectedAnnotationId}
              setSelectedId={setSelectedAnnotationId}
            />
          )}

          {/* Left cluster — toolbar (context-sensitive) */}
          <div
            data-html2canvas-ignore="true"
            className="absolute top-0 left-0 flex flex-col gap-2 m-4 z-10"
          >
            {isFormEnabled ? (
              <div className="bg-white rounded-md shadow-md">
                {/* <input
                  type="file"
                  id="settings-upload"
                  accept=".json"
                  onChange={onClickUploadDrawing}
                  style={{ display: "none" }}
                />
                <label
                  htmlFor="settings-upload"
                  className="flex items-center text-sm px-3 py-2 cursor-pointer hover:bg-gray-50 rounded-md"
                >
                  <FileCheck className="w-4 h-4 text-neutral-500 mr-2" />
                  Open File
                </label> */}
              </div>
            ) : (
              <>
                <div className="flex flex-row">
                  <div className="bg-white p-3 rounded-md shadow-md mr-2">
                    <input
                      type="file"
                      id="file-upload"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: "none" }}
                    />
                    <label
                      htmlFor="file-upload"
                      className="flex cursor-pointer"
                      title="Add image"
                    >
                      <ImagePlus className="w-4 h-4" />
                    </label>
                  </div>
                  <button
                    className="bg-white p-3 rounded-md shadow-md mr-2"
                    onClick={addTextAnnotation}
                    title="Add text"
                  >
                    <Type className="w-4 h-4" />
                  </button>
                  <button
                    className="bg-white p-3 rounded-md shadow-md"
                    onClick={addArrowAnnotation}
                    title="Add arrow"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                {/* <div className="bg-white rounded-md shadow-md">
                  <button
                    className="flex items-center text-sm px-3 py-2 hover:bg-gray-50 rounded-md w-full"
                    onClick={onClickDownloadDrawing}
                  >
                    <Save className="w-4 h-4 text-neutral-500 mr-2" />
                    Save File
                  </button>
                </div> */}
              </>
            )}
          </div>

          {/* Right cluster — units + primary action */}
          <div
            data-html2canvas-ignore="true"
            className="absolute top-0 right-0 flex gap-3 m-4 z-10 items-start"
          >
            <div
              className={`flex rounded-md shadow-md overflow-hidden text-sm font-medium ${
                unitDisabled ? "opacity-50" : ""
              }`}
            >
              <button
                onClick={() => setUnit(true)}
                disabled={unitDisabled}
                className={`px-4 py-2 transition-colors ${
                  isUnitFt
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                } ${unitDisabled ? "cursor-not-allowed" : ""}`}
              >
                ft
              </button>
              <button
                onClick={() => setUnit(false)}
                disabled={unitDisabled}
                className={`px-4 py-2 transition-colors border-l border-gray-200 ${
                  !isUnitFt
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                } ${unitDisabled ? "cursor-not-allowed" : ""}`}
              >
                in
              </button>
            </div>

            {/* {isFormEnabled && (
              <button
                onClick={onClickGenerateDrawing}
                disabled={!canCreateDrawing}
                title={
                  canCreateDrawing
                    ? "Create drawing from entered sides"
                    : "Enter number of sides and a length for each side first"
                }
                className={`text-sm font-medium px-4 py-2 rounded-md shadow-md transition-colors bg-blue-600 text-white hover:bg-blue-700 ${
                  !canCreateDrawing ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                Create Drawing
              </button>
            )} */}
          </div>

          {/* Bottom-right — Reset (only after drawing is created) */}
          {/* {!isFormEnabled && (
            <button
              data-html2canvas-ignore="true"
              onClick={onClickRestart}
              className="absolute bottom-0 right-0 m-4 z-10 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium px-4 py-2 rounded-md shadow-md border border-gray-200"
              title="Clear the drawing and start over"
            >
              Reset
            </button>
          )} */}

          {/* Bottom-right action cluster — context-aware:
              • Create Drawing (before the drawing exists)
              • Generate Quote  (drawing made, still in form view)
              • Download PDF    (in the quote view) */}
          <div
            data-html2canvas-ignore="true"
            className="absolute bottom-0 right-0 m-4 z-10 flex gap-2"
          >
            {isFormEnabled ? (
              <button
                onClick={onClickGenerateDrawing}
                disabled={!canCreateDrawing}
                title={
                  canCreateDrawing
                    ? "Create drawing from entered sides"
                    : "Enter number of sides and a length for each side first"
                }
                className={`text-sm font-medium px-4 py-2 rounded-md shadow-md transition-colors bg-blue-600 text-white hover:bg-blue-700 ${
                  !canCreateDrawing ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                Create Drawing
              </button>
            ) : show ? (
              <button
                onClick={nextButton}
                className="text-sm font-medium px-4 py-2 rounded-md shadow-md transition-colors bg-blue-600 text-white hover:bg-blue-700"
              >
                Generate Quote
              </button>
            ) : (
              <button
                onClick={() => onClickDownloadPdf()}
                disabled={isGeneratingPdf}
                className={`text-sm font-medium px-4 py-2 rounded-md shadow-md transition-colors bg-white border border-blue-600 text-blue-600 hover:bg-blue-50 ${
                  isGeneratingPdf ? "opacity-60 cursor-not-allowed" : ""
                }`}
              >
                {isGeneratingPdf ? "Generating PDF..." : "Download PDF"}
              </button>
            )}
          </div>
        </div>

        {/* Configuration part */}
        <div
          className="bg-white w-1/4 min-w-[300px] border-l border-[#373f44] px-4 overflow-y-auto shadow-lg"
          id="quote_id_0"
        >
            <div className="mt-4">
              {show ? (
                <div className="flex flex-col space-y-4 mb-2">
                  <div className="flex justify-between">
                    <div className="flex gap-6"></div>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => setShow(!show)}
                  className="h-8 text-xl rounded-lg cursor-pointer py-1 text-black hover:text-blue-600"
                >
                  <ArrowLeft className="w-6 h-6" />
                </div>
              )}
              {show ? (
                <>
                  {isFormEnabled ? (
                    // State 1: drawing not yet created — geometry is editable,
                    // quote-only controls (spigots/screws/connectors) hidden.
                    <>
                      <div>
                        <SidesLength
                          incompleteSidesPrompt={incompleteSidesPrompt}
                        />
                      </div>
                      <div>
                        <Angles />
                      </div>
                      <div>
                        <DistanceOfGlass />
                      </div>
                      <div>
                        <GlassPanelHeight />
                      </div>
                      {incompleteSidesPrompt && (
                        <div className="text-red-500 text-sm italic px-2">
                          {incompleteSidesPrompt}
                        </div>
                      )}
                    </>
                  ) : (
                    // State 2: drawing created — geometry is locked, shown as
                    // a compact summary; only spigots/screws/connectors are
                    // editable so the user can iterate on the quote.
                    <>
                      <ReadOnlyGeometrySummary
                        sidesCount={numberOfSides}
                        angles={northAngles}
                        distanceFromGP={distanceFromGP}
                        isglassHeight42={isglassHeight42}
                      />
                      <div>
                        <SpigotsAndScrew
                          blackMattOption={String(blackMattOption)}
                          setBlackMattOption={(v: string) =>
                            setBlackMattOption(v === "true")
                          }
                          screwType={String(screwType)}
                          setScrewType={(v: string) => setScrewType(v === "true")}
                        />
                      </div>
                      <div>
                        <ConnectorPicker
                          data={connectors}
                          onChange={setConnectorSelection}
                        />
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="pt-2">
                  <Quote
                    pricing={pricing}
                    lengthOfSidesArray={
                      threeScene?.measure?.sidesLengthforQuote ?? []
                    }
                    blackMattOption={String(blackMattOption)}
                    screwType={String(screwType)}
                    isglassHeight42={isglassHeight42}
                    email=""
                    connectorSelection={connectorSelection}
                  />
                  {/* <div className="pt-4">
                    <label className="text-xl font-bold">
                      Type your email
                    </label>
                    {emailValidMessage && (
                      <div className="text-xs text-red-500 px-2 italic">
                        {emailValidMessage}
                      </div>
                    )}
                    <div className="mt-2">
                      <input
                        className="shadow appearance-none border rounded w-full h-10 py-1 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        type="text"
                        placeholder="Email..."
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col bottom-0 py-1 px-2 border-t border-[#DBDBDB] mt-4">
                    <button
                      onClick={() => console.log("submit")}
                      className="bg-blue-600 text-white hover:bg-blue-800 font-bold py-2 px-4 rounded-xl my-2"
                    >
                      Submit
                    </button>
                  </div> */}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
}
