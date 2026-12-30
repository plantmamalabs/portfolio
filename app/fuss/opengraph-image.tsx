import { fussImage } from "@/components/fuss-image";

export const contentType = "image/png";
export const size = { width: 1200, height: 630 };
export default function Image() {
  return fussImage({
    target: "Fuss fault injection",
    fault: "36-repo matrix and write-ups",
    verdict: "Zero-root checks",
    path: "/fuss",
  });
}
