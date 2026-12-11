import { createBrowserRouter } from "react-router";
import { ModuleLayout } from "./components/ModuleLayout";
import { ImpactIntro } from "./components/ImpactIntro";
import { Instructions } from "./components/Instructions";
import { ImpactSimulation } from "./components/ImpactSimulation";
import { ImpactAI } from "./components/ImpactAI";
import { ImpactConsequence } from "./components/ImpactConsequence";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: ModuleLayout,
    children: [
      { index: true, Component: ImpactIntro },
      { path: "instructions", Component: Instructions },
      { path: "simulation", Component: ImpactSimulation },
      { path: "ai-interaction", Component: ImpactAI },
      { path: "consequence", Component: ImpactConsequence },
    ],
  },
]);
