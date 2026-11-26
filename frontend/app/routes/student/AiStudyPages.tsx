import { useParams } from "react-router";
import DocumentPageReader from "@/components/ai-study/DocumentPageReader";

export function meta() {
  return [{ title: "Source pages · LAPS" }];
}

export default function AiStudyPages() {
  const { id = "" } = useParams();
  return <DocumentPageReader materialId={id} basePath="/app/ai-study" />;
}
