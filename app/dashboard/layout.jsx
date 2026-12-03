"use client";
import React from "react";
import Header from "./_components/Header";
import { usePathname } from "next/navigation";
import logo from "../../public/logo.svg";
import { useState } from "react";
import { WebCamContext } from "./WebCamContext";

const DashboardLayout = ({ children }) => {
  const [webCamEnabled, setWebCamEnabled] = useState(false);
  const [visualAnalysisEnabled, setVisualAnalysisEnabled] = useState(false);
  // noMargin && !noMargin ? 'mx-5 md:mx-20 lg:mx-36' : ''
  const pathname = usePathname()
  const isInterviewStart =
    pathname.startsWith("/dashboard/interview/") && pathname.endsWith("/start");

  return (
    <div>
        <Header logo={logo} />
        <div className={
        isInterviewStart
        ? 'mx-2 sm:mx-4 lg:mx-6'
        : pathname !== '/dashboard/learn' && pathname !== '/dashboard/courses'
        ? 'mx-5 md:mx-20 lg:mx-36'
        : ''
    }>
          <WebCamContext.Provider
            value={{
              webCamEnabled,
              setWebCamEnabled,
              visualAnalysisEnabled,
              setVisualAnalysisEnabled,
            }}
          >
            {children}
          </WebCamContext.Provider>
        </div>
    </div>
  );
};

export default DashboardLayout;
