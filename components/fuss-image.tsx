import { ImageResponse } from "next/og";

export function fussImage({target, fault, verdict, path = "/fuss"}: {target:string; fault:string; verdict:string; path?: string}) {
  return new ImageResponse(<div style={{display:"flex", flexDirection:"column", justifyContent:"space-between", width:"100%", height:"100%", background:"#171b16", padding:72, color:"white"}}>
    <div style={{display:"flex", fontSize:36}}>Fuss  /  PlantMamaLabs</div>
    <div style={{display:"flex", flexDirection:"column"}}>
      <div style={{display:"flex", fontSize:72}}>{target}</div>
      <div style={{display:"flex", fontSize:44, color:"#bfceba"}}>{fault}</div>
    </div>
    <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-end"}}>
      <div style={{display:"flex", fontSize:56, color:"#98da78"}}>{verdict}</div>
      <div style={{display:"flex", fontSize:28, color:"#bfceba"}}>plantmamalabs.xyz{path}</div>
    </div>
  </div>, { width:1200, height:630 });
}
