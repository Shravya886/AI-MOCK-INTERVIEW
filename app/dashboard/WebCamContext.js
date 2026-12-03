"use client";

import { createContext } from "react";

const defaultContext = {
  webCamEnabled: false,
  setWebCamEnabled: () => {},
  visualAnalysisEnabled: false,
  setVisualAnalysisEnabled: () => {},
};

export const WebCamContext = createContext(defaultContext);
