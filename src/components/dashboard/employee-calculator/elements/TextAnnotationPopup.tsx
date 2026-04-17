"use client";

import React, { useState } from "react";

interface TextAnnotationPopupProps {
  setShowPopup: (show: boolean) => void;
  setTextAnnotations: (text: string) => void;
}

function TextAnnotationPopup({
  setShowPopup,
  setTextAnnotations,
}: TextAnnotationPopupProps) {
  const [newAnnotation, setNewAnnotation] = useState<string>("");

  return (
    <div className="absolute z-50 w-full h-full flex items-center justify-center bg-opacity-50 bg-black">
      <div className="bg-white p-5 rounded-md">
        <h2 className="text-2xl mb-2">Add New Annotation</h2>
        <textarea
          className="border-2 border-gray-200 p-2 w-full"
          value={newAnnotation}
          onChange={(e) => setNewAnnotation(e.target.value)}
        />
        <div className="flex justify-end mt-3">
          <button
            className="mr-2 px-4 py-2 bg-blue-500 text-white rounded-md"
            onClick={() => {
              setTextAnnotations(newAnnotation);
              setNewAnnotation("");
              setShowPopup(false);
            }}
          >
            Add
          </button>
          <button
            className="px-4 py-2 bg-red-500 text-white rounded-md"
            onClick={() => setShowPopup(false)}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default TextAnnotationPopup;
