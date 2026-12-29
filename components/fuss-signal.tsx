export function FussSignal() {
  return <svg aria-hidden="true" viewBox="0 0 440 100" className="w-full" fill="none">
    {[20,50,80].map(y => <path key={y} d={`M0 ${y}H440`} stroke="#41463e" strokeDasharray="3 6" />)}
    <g stroke="#98da78" strokeWidth="2.5" strokeLinejoin="round">
      <path d="M0 50H68L98 20H172M0 50H172M68 50L98 80H342L372 50H440M268 20H342L372 50H268"/>
      {[20,50,80].flatMap(y => [120,320].map(x => <circle key={x+y} cx={x} cy={y} r="5" fill="#171b16"/>))}
    </g>
    <path d="M172 20H268M172 50H268" stroke="#858b80" strokeDasharray="4 6"/>
    <path d="M228 5L208 34H225L212 66L239 29H222Z" fill="#ffbd79"/>
  </svg>;
}
