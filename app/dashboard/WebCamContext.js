"use client";

import { createContext } from "react";

const defaultContext = {
  webCamEnabled: false,
  setWebCamEnabled: () => {},
};

export const WebCamContext = createContext(defaultContext);
