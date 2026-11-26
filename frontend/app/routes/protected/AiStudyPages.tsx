import { useParams } from "react-router";
import DocumentPageReader from "@/components/ai-study/DocumentPageReader";

export function meta() {
  return [{ title: "Source pages review · LAPS" }];
}

export default function AdminAiStudyPages() {
  const { id = "" } = useParams();
  return (
    <DocumentPageReader
      materialId={id}
      basePath="/laps-ai-study"
      packHref="/laps-ai-study"
    />
  );
}
