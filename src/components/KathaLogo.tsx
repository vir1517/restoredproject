import { cn } from "@/lib/utils";

export const KathaLogo = ({ className }: { className?: string }) => {
  return (
    <svg
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
    >
      <defs>
        <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style={{ stopColor: "hsl(35, 50%, 85%)", stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: "hsl(35, 60%, 75%)", stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      
      {/* Outer decorative border */}
      <circle cx="100" cy="100" r="98" fill="hsl(30, 20%, 25%)" />
      <circle cx="100" cy="100" r="94" fill="hsl(35, 70%, 60%)" />
      <circle cx="100" cy="100" r="90" fill="hsl(30, 20%, 25%)" />

      {/* Inner Scene Circle */}
      <circle cx="100" cy="100" r="88" fill="hsl(43, 33%, 91%)"/>

      {/* Main content with clipping */}
      <g clipPath="url(#circle-clip)">
        <path d="M 12,100 C 30,120 70,125 100,120 C 130,115 170,120 188,100 V 200 H 12 Z" fill="hsl(25, 55%, 50%)" />
        <path d="M 12,110 C 40,135 80,130 100,135 C 120,140 160,135 188,115 V 200 H 12 Z" fill="hsl(90, 20%, 35%)" />
        <path d="M 12,125 C 30,140 70,145 100,140 C 130,135 170,145 188,130 V 200 H 12 Z" fill="hsl(25, 65%, 60%)" />

        {/* Building */}
        <path d="M105 130 L 105 95 L 155 95 L 155 130 Z" fill="hsl(25, 70%, 65%)" />
        <path d="M108 130 L 108 100 L 152 100 L 152 130 Z" fill="hsl(30, 20%, 25%)" />
        <path d="M110 128 L 110 102 L 150 102 L 150 128 Z" fill="hsl(25, 70%, 65%)" />
        <path d="M 120 105 A 10 10 0 0 0 140 105 L 130 105 Z" fill="hsl(30, 20%, 25%)" />
        <path d="M 115 95 A 20 20 0 0 1 145 95 L 130 95 Z" fill="hsl(25, 70%, 65%)" />
        <path d="M130 75 L 128 80 L 132 80Z" fill="hsl(30, 20%, 25%)" />
        <path d="M130 75 L 130 95" stroke="hsl(30, 20%, 25%)" strokeWidth="1" />
        <path d="M 125 95 A 10 10 0 0 1 135 95" stroke="hsl(30, 20%, 25%)" strokeWidth="1" fill="none"/>

        {/* Tree */}
        <rect x="78" y="95" width="4" height="20" fill="hsl(30, 20%, 25%)" rx="2" />
        <circle cx="80" cy="90" r="15" fill="hsl(80, 25%, 45%)" />
        <circle cx="70" cy="95" r="10" fill="hsl(80, 25%, 45%)" />
        <circle cx="90" cy="95" r="10" fill="hsl(80, 25%, 45%)" />

        {/* Bird */}
        <path d="M 80 60 Q 85 55, 90 60 L 95 58 Q 90 65, 85 65 Q 80 65, 75 58 Z" fill="hsl(30, 20%, 25%)" />

        {/* Speckles */}
        <circle cx="105" cy="70" r="1" fill="hsl(25, 70%, 65%)" />
        <circle cx="95" cy="75" r="1" fill="hsl(25, 70%, 65%)" />
        <circle cx="115" cy="80" r="1.2" fill="hsl(25, 70%, 65%)" />
        <circle cx="140" cy="65" r="0.8" fill="hsl(25, 70%, 65%)" />
        <circle cx="150" cy="85" r="1" fill="hsl(25, 70%, 65%)" />

      </g>
       {/* Decorative pattern */}
       <g transform="translate(100,100)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map(angle => (
           <g key={angle} transform={`rotate(${angle})`}>
             <path d="M 0 -92 a 5 5 0 1 1 0 0.1" stroke="hsl(30, 20%, 25%)" strokeWidth="1.5" fill="none"/>
             <path d="M 0 -80 c 10 0, 10 10, 20 10" stroke="hsl(30, 20%, 25%)" strokeWidth="2.5" fill="none"/>
             <path d="M 0 -80 c -10 0, -10 10, -20 10" stroke="hsl(30, 20%, 25%)" strokeWidth="2.5" fill="none"/>
             <circle cx="22" cy="-68" r="3" fill="hsl(30, 20%, 25%)"/>
             <circle cx="-22" cy="-68" r="3" fill="hsl(30, 20%, 25%)"/>
           </g>
        ))}
       </g>
       <clipPath id="circle-clip">
         <circle cx="100" cy="100" r="88" />
       </clipPath>
    </svg>
  );
};
