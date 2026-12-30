import { ImageResponse } from "next/og";

export function fussImage({target, fault, verdict}: {target:string; fault:string; verdict:string}) {
  return new ImageResponse(<div style={{display:"flex", flexDirection:"column", justifyContent:"space-between", width:"100%", height:"100%", background:"#171b16", padding:72, color:"white"}}>
    <div style={{fontSize:36}}>Fuss  /  PlantMamaLabs</div>
    <div style={{display:"flex", flexDirection:"column"}}>
      <div style={{fontSize:92}}>{target}</div>
      <div style={{fontSize:56, color:"#bfceba"}}>{fault}</div>
    </div>
    <div style={{fontSize:70, color:"#98da78"}}>{verdict}</div>
  </div>, { width:1200, height:630 });
}
