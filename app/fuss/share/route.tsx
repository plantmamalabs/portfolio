import { ImageResponse } from "next/og";
import { getFindings, trophy } from "@/lib/fuss";

export const dynamic = "force-static";
export const revalidate = 43200;

export async function GET() {
  const { reported, projects, fixed } = await getFindings();
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: 74, background: "#171b16", color: "white" }}>
      <div style={{ display: "flex", alignItems: "baseline", fontSize: 108 }}>Fuss, <span style={{ marginLeft: 24, fontSize: 44 }}>by Kriyanshi Shah</span></div>
      <div style={{ display: "flex", justifyContent: "space-between", borderTop: "2px solid #43543f", paddingTop: 34 }}>
        {[[reported,"Bugs reported"],[projects,"Projects"],[fixed,"Fixed"]].map(([value,label]) =>
          <div key={label} style={{ display: "flex", flexDirection: "column", fontSize: 38 }}>
            <span style={{ color: "#98da78", fontSize: 105 }}>{value}</span>{label}
          </div>)}
      </div>
      <div style={{ fontSize: 26, color: "#bfceba" }}>{trophy.replace("https://", "")}</div>
    </div>, { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=0, must-revalidate" } });
}
