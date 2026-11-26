/**
 * Compatibility entrypoint — pipeline lives in `./aiStudy/*`.
 * Prefer `enqueueProcessMaterial` for new call sites.
 */
export { processAiStudyMaterial } from "./aiStudy/process";
export { enqueueProcessMaterial, startAiStudyWorker } from "./aiStudy/queue";
