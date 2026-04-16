"use client";

import React from "react";
import { Compass } from "lucide-react";

interface ImageAddNotificationProps {
  setImageAddNotification: (show: boolean) => void;
}

function ImageAddNotification({
  setImageAddNotification,
}: ImageAddNotificationProps) {
  return (
    <div className="fixed  top-1/3 bg-white left-56 flex items-center justify-center z-50">
      <div className="rounded-lg p-8 shadow-lg">
        <div className="flex items-center justify-center">
          <Compass className="text-4xl text-blue-800" />
        </div>
        <h4 className="text-base mb-4 text-blue-700">
          Select two points on the image and provide accurate distance between
          these two points !
        </h4>
        <button
          className="bg-blue-800 text-blue-200 px-6 py-2 rounded-lg font-bold"
          onClick={() => setImageAddNotification(false)}
        >
          Close
        </button>
      </div>
    </div>
  );
}

export default ImageAddNotification;
