import { createBrowserRouter } from "react-router";
import { ModuleLayout } from "./components/ModuleLayout";
import { ImpactIntro } from "./components/ImpactIntro";
import { Instructions } from "./components/Instructions";
import { ImpactSimulation } from "./components/ImpactSimulation";
import { ImpactAI } from "./components/ImpactAI";
import { ImpactConsequence } from "./components/ImpactConsequence";
import { ReflectionModule } from "./components/ReflectionModule";
import { SandboxIntro } from "./components/SandboxIntro";
import { SandboxMain } from "./components/SandboxMain";
import { InteractionAIGoals } from "./components/InteractionAIGoals";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: ModuleLayout,
    children: [
      { index: true, Component: ImpactIntro },
      { path: "instructions", Component: Instructions },
      { path: "simulation", Component: ImpactSimulation },
      { path: "goal-selection", Component: InteractionAIGoals },
      { path: "ai-interaction", Component: ImpactAI },
      { path: "consequence", Component: ImpactConsequence },
      { path: "reflection", Component: ReflectionModule },
      { path: "sandbox-intro", Component: SandboxIntro },
      { path: "sandbox-main", Component: SandboxMain },
    ],
  },
]);
