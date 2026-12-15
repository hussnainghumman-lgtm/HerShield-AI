import { useCallback, useEffect, useState } from "react";
import {
  EDU_PROGRESS_KEY,
  EDU_STEPS_KEY,
  readJson,
  writeJson,
} from "../utils/educationUtils";

// Education progress, saved in this browser only:
// - completed: ids of finished lessons (badge earned)
// - steps: furthest step reached in each lesson
export default function useEducationProgress() {
  const [completed, setCompleted] = useState(() => {
    const value = readJson(EDU_PROGRESS_KEY, []);
    return Array.isArray(value) ? value : [];
  });
  const [steps, setSteps] = useState(() => {
    const value = readJson(EDU_STEPS_KEY, {});
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  });

  useEffect(() => writeJson(EDU_PROGRESS_KEY, completed), [completed]);
  useEffect(() => writeJson(EDU_STEPS_KEY, steps), [steps]);

  const reachStep = useCallback((id, index) => {
    setSteps((prev) =>
      prev[id] != null && prev[id] >= index ? prev : { ...prev, [id]: index }
    );
  }, []);

  const complete = useCallback((id) => {
    setCompleted((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const restart = useCallback((id) => {
    setCompleted((prev) => prev.filter((item) => item !== id));
    setSteps((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  return { completed, steps, reachStep, complete, restart };
}
