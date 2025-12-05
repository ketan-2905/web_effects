// import React from "react";

// type SliceContent = {
//   id: string;
//   type: string;
//   src: string;
//   label?: string;
// };

// type RadialMediaSlicesProps = {
//   size?: number; // px
//   innerRadius?: number; // hole radius
//   outerRadius?: number; // outer radius
//   data: SliceContent[];
// };

// const RadialMediaSlices: React.FC<RadialMediaSlicesProps> = ({
//   size = 600,
//   innerRadius = 200,
//   outerRadius = 280,
//   data
// }) => {
//   const cx = size / 2;
//   const cy = size / 2;

//   const sliceAngle = 360 / data.length;
//   const rad = (deg: number) => (deg * Math.PI) / 180;

//   /**
//    * Build donut-slice path (outer arc + inner arc)
//    */
//   const createSlicePath = (startAngle: number, endAngle: number) => {
//     const x1 = cx + outerRadius * Math.cos(rad(startAngle));
//     const y1 = cy + outerRadius * Math.sin(rad(startAngle));

//     const x2 = cx + outerRadius * Math.cos(rad(endAngle));
//     const y2 = cy + outerRadius * Math.sin(rad(endAngle));

//     const x3 = cx + innerRadius * Math.cos(rad(endAngle));
//     const y3 = cy + innerRadius * Math.sin(rad(endAngle));

//     const x4 = cx + innerRadius * Math.cos(rad(startAngle));
//     const y4 = cy + innerRadius * Math.sin(rad(startAngle));

//     const largeArc = endAngle - startAngle > 180 ? 1 : 0;

//     return `
//       M ${x1} ${y1}
//       A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x2} ${y2}
//       L ${x3} ${y3}
//       A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4}
//       Z
//     `;
//   };

//   return (
//     <svg width={size} height={size} className="overflow-visible">
//       {data.map((item, index) => {
//         const startAngle = index * sliceAngle;
//         const endAngle = startAngle + sliceAngle;
//         const pathId = `slice-path-${item.id}`;

//         return (
//           <g key={item.id}>
//             {/* Slice Shape */}
//             <path
//               id={pathId}
//               d={createSlicePath(startAngle, endAngle)}
//               className="fill-gray-300"
//             />

//             {/* ClipPath using slice shape */}
//             <clipPath id={`clip-${pathId}`}>
//               <use href={`#${pathId}`} />
//             </clipPath>

//             {/* CONTENT INSIDE SLICE (image or video) */}
//             {/* {item.type === "image" ? (
//               <image
//                 href={item.src}
//                 clipPath={`url(#clip-${pathId})`}
//                 width={size}
//                 height={size}
//                 preserveAspectRatio="xMidYMid slice"
//               />
//             ) : (
//               <foreignObject
//                 width={size}
//                 height={size}
//                 clipPath={`url(#clip-${pathId})`}
//               >
//                 <video
//                   src={item.src}
//                   className="w-full h-full object-cover"
//                   autoPlay
//                   loop
//                   muted
//                 />
//               </foreignObject>
//             )} */}

//             <g clipPath={`url(#clip-${pathId})`}>
//   {item.type === "image" ? (
//     <image
//       href={item.src}
//       width={size}
//       height={size}
//       preserveAspectRatio="xMidYMid slice"
//       style={{
//         transform: "scale(1.2)",        // zoom so more media is visible
//         transformOrigin: "center center"
//       }}
//     />
//   ) : (
//     <foreignObject width={size} height={size}>
//       <video
//         src={item.src}
//         autoPlay
//         loop
//         muted
//         className="w-full h-full object-cover"
//         style={{
//           transform: "scale(1.2)",      // max visibility inside slice
//           transformOrigin: "center center"
//         }}
//       />
//     </foreignObject>
//   )}
// </g>

//             {/* Optional label */}
//             {/* {item.label && (
//               <text
//                 x={cx}
//                 y={cy}
//                 className="text-xs fill-white font-semibold"
//                 transform={`rotate(${startAngle + sliceAngle / 2}, ${cx}, ${cy}) translate(0, -${innerRadius + (outerRadius - innerRadius) / 2})`}
//                 textAnchor="middle"
//                 dominantBaseline="middle"
//               >
//                 {item.label}
//               </text>
//             )} */}
//           </g>
//         );
//       })}
//     </svg>
//   );
// };

// export default RadialMediaSlices;
// import React, { useState, useRef } from "react";

// type SliceContent = {
//   id: string;
//   type: string;
//   src: string;
//   label?: string;
// };

// type Props = {
//   size?: number;
//   innerRadius?: number;
//   outerRadius?: number;
//   data: SliceContent[];
// };

// const RadialMediaSelector: React.FC<Props> = ({
//   size = 350,
//   innerRadius = 70,
//   outerRadius = 140,
//   data
// }) => {
//   const cx = size / 2;
//   const cy = size / 2;

//   const sliceAngle = 360 / data.length;
//   const rad = (deg: number) => (deg * Math.PI) / 180;

//   // pointer angle state (0 degrees = right)
//   const [pointerAngle, setPointerAngle] = useState(0);

//   // calculate selected slice index
//   const selectedIndex = Math.floor((pointerAngle % 360) / sliceAngle);
//   const selectedSlice = data[selectedIndex];

//   // ----- slice path generator -----
//   const createSlicePath = (startAngle: number, endAngle: number) => {
//     const x1 = cx + outerRadius * Math.cos(rad(startAngle));
//     const y1 = cy + outerRadius * Math.sin(rad(startAngle));

//     const x2 = cx + outerRadius * Math.cos(rad(endAngle));
//     const y2 = cy + outerRadius * Math.sin(rad(endAngle));

//     const x3 = cx + innerRadius * Math.cos(rad(endAngle));
//     const y3 = cy + innerRadius * Math.sin(rad(endAngle));

//     const x4 = cx + innerRadius * Math.cos(rad(startAngle));
//     const y4 = cy + innerRadius * Math.sin(rad(startAngle));

//     const largeArc = endAngle - startAngle > 180 ? 1 : 0;

//     return `
//       M ${x1} ${y1}
//       A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x2} ${y2}
//       L ${x3} ${y3}
//       A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4}
//       Z
//     `;
//   };

//   // ----- pointer dragging logic -----
//   const svgRef = useRef<SVGSVGElement>(null);

//   const handleMove = (e: React.MouseEvent<SVGSVGElement>) => {
//     const svg = svgRef.current;
//     if (!svg) return;

//     const rect = svg.getBoundingClientRect();
//     const x = e.clientX - rect.left - cx;
//     const y = e.clientY - rect.top - cy;

//     const angle = (Math.atan2(y, x) * 180) / Math.PI;
//     setPointerAngle((angle + 360) % 360);
//   };

//   const handleDown = (e: any) => {
//     e.target.setPointerCapture(e.pointerId);
//   };

//   return (
//     <div className="relative flex justify-center items-center">
//       {/* Background media */}
//       <div className="absolute inset-0 -z-10">
//         {selectedSlice.type === "image" ? (
//           <img
//             src={selectedSlice.src}
//             className="w-full h-full object-cover opacity-80"
//           />
//         ) : (
//           <video
//             src={selectedSlice.src}
//             autoPlay
//             loop
//             muted
//             className="w-full h-full object-cover opacity-80"
//           />
//         )}
//       </div>

//       {/* Main SVG */}
//       <svg
//         ref={svgRef}
//         width={size}
//         height={size}
//         onMouseMove={handleMove}
//         onPointerDown={handleDown}
//         className="touch-none"
//       >
//         {/* ----- slices ----- */}
//         {data.map((item, index) => {
//           const startAngle = index * sliceAngle;
//           const endAngle = startAngle + sliceAngle;
//           const pathId = `slice-${item.id}`;

//           return (
//             <g key={item.id}>
//               <path
//                 id={pathId}
//                 d={createSlicePath(startAngle, endAngle)}
//                 className="fill-gray-400"
//               />

//               <clipPath id={`clip-${pathId}`}>
//                 <use href={`#${pathId}`} />
//               </clipPath>

//               {/* Media inside slice */}
//               <g clipPath={`url(#clip-${pathId})`}>
//                 {item.type === "image" ? (
//                   <image
//                     href={item.src}
//                     width={size}
//                     height={size}
//                     preserveAspectRatio="xMidYMid slice"
//                     style={{ transform: "scale(1.2)", transformOrigin: "center" }}
//                   />
//                 ) : (
//                   <foreignObject width={size} height={size}>
//                     <video
//                       src={item.src}
//                       autoPlay
//                       loop
//                       muted
//                       className="w-full h-full object-cover"
//                       style={{
//                         transform: "scale(1.2)",
//                         transformOrigin: "center"
//                       }}
//                     />
//                   </foreignObject>
//                 )}
//               </g>
//             </g>
//           );
//         })}

//         {/* ----- pointer stick ----- */}
//         <line
//           x1={cx}
//           y1={cy}
//           x2={cx + outerRadius * Math.cos(rad(pointerAngle))}
//           y2={cy + outerRadius * Math.sin(rad(pointerAngle))}
//           stroke="red"
//           strokeWidth={4}
//           strokeLinecap="round"
//         />

//         {/* pointer knob */}
//         <circle
//           cx={cx}
//           cy={cy}
//           r={7}
//           className="fill-red-500 cursor-pointer"
//         />
//       </svg>
//     </div>
//   );
// };

// export default RadialMediaSelector;
import React, { useState, useRef, useEffect } from "react";

type SliceContent = {
  id: string;
  type: string;
  src: string;
  label?: string;
  descirption?: string;
};

type Props = {
  size?: number;
  innerRadius?: number;
  outerRadius?: number;
  data: SliceContent[];
};

const RadialMediaSelector: React.FC<Props> = ({
  size = 1000,
  innerRadius = 200,
  outerRadius = 280,
  data,
}) => {
  const cx = size / 2;
  const cy = size / 2;

  const sliceAngle = 360 / data.length;
  const rad = (deg: number) => (deg * Math.PI) / 180;

  // pointer angle state
  const [pointerAngle, setPointerAngle] = useState(0);

  // calculate selected slice index
  const selectedIndex = Math.floor((pointerAngle % 360) / sliceAngle);
  const selectedSlice = data[selectedIndex];

  // --- Create donut slice path ---
  const createSlicePath = (start: number, end: number) => {
    const x1 = cx + outerRadius * Math.cos(rad(start));
    const y1 = cy + outerRadius * Math.sin(rad(start));

    const x2 = cx + outerRadius * Math.cos(rad(end));
    const y2 = cy + outerRadius * Math.sin(rad(end));

    const x3 = cx + innerRadius * Math.cos(rad(end));
    const y3 = cy + innerRadius * Math.sin(rad(end));

    const x4 = cx + innerRadius * Math.cos(rad(start));
    const y4 = cy + innerRadius * Math.sin(rad(start));

    const largeArc = end - start > 180 ? 1 : 0;

    return `
      M ${x1} ${y1}
      A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x2} ${y2}
      L ${x3} ${y3}
      A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4}
      Z
    `;
  };

  // --- Auto rotation animation ---
  useEffect(() => {
    const interval = setInterval(() => {
      setPointerAngle((prev) => (prev + 0.4) % 360);
    }, 30);

    return () => clearInterval(interval);
  }, []);

  // drag pointer
  const svgRef = useRef<SVGSVGElement>(null);

  const handleMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;

    const rect = svg.getBoundingClientRect();
    const x = e.clientX - rect.left - cx;
    const y = e.clientY - rect.top - cy;

    const angle = (Math.atan2(y, x) * 180) / Math.PI;
    setPointerAngle((angle + 360) % 360);
  };

  const handleDown = (e: any) => {
    e.target.setPointerCapture(e.pointerId);
  };

  const isRightSide = pointerAngle >= 270 || pointerAngle <= 90;

  return (
    <div className="flex justify-center items-center max-h-screen overflow-hidden ">
      {/* Background media for selected slice */}
      <div className="absolute inset-0 -z-10 h-screen w-screen ">
        {selectedSlice.type === "image" ? (
          <img
            src={selectedSlice.src}
            className="w-full h-full object-cover opacity-60 "
          />
        ) : (
          <video
            src={selectedSlice.src}
            autoPlay
            loop
            muted
            className="w-full h-full object-cover opacity-60 "
          />
        )}
      </div>

      {/* Main SVG */}
      <svg
        ref={svgRef}
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        onMouseMove={handleMove}
        onPointerDown={handleDown}
        className="touch-none"
      >
        {/* ----- SLICES ----- */}
        {data.map((item, i) => {
          const start = i * sliceAngle;
          const end = start + sliceAngle;
          const id = `slice-${item.id}`;

          return (
            <g key={item.id}>
              {/* slice shape */}
              <path
                id={id}
                d={createSlicePath(start, end)}
                className={`fill-gray-400 transition-all duration-200
                 `}
              />

              {/* clip path */}
              <clipPath id={`clip-${id}`}>
                <use href={`#${id}`} />
              </clipPath>

              {/* media inside slice */}
              <g clipPath={`url(#clip-${id})`}>
                {item.type === "image" ? (
                  <image
                    href={item.src}
                    width={size}
                    height={size}
                    preserveAspectRatio="xMidYMid slice"
                    style={{
                      transform: "scale(1.2)",
                      transformOrigin: "center",
                    }}
                  />
                ) : (
                  <foreignObject width={size} height={size}>
                    <video
                      src={item.src}
                      autoPlay
                      loop
                      muted
                      className="w-full h-full object-cover"
                      style={{
                        transform: "scale(1.2)",
                        transformOrigin: "center",
                      }}
                    />
                  </foreignObject>
                )}
              </g>
            </g>
          );
        })}

        {/* ----- POINTER (radius stick) ----- */}
        <line
          x1={cx + innerRadius * Math.cos(rad(pointerAngle))}
          y1={cy + innerRadius * Math.sin(rad(pointerAngle))}
          x2={cx + outerRadius * Math.cos(rad(pointerAngle))}
          y2={cy + outerRadius * Math.sin(rad(pointerAngle))}
          stroke="yellow"
          strokeWidth={1}
          strokeLinecap="round"
          className="transition-all duration-200"
        />

        {/* pointer knob */}
        {/* <circle cx={cx} cy={cy} r={7} className="fill-red-500" /> */}

        {/* ----- MOVING TEXT LABEL ----- */}
        {/* <text
          x={cx + (outerRadius + 22) * Math.cos(rad(pointerAngle))}
          y={cy + (outerRadius + 22) * Math.sin(rad(pointerAngle))}
          textAnchor="middle"
          dominantBaseline="middle"
          className={`font-semibold transition-all duration-200
            ${
              selectedIndex >= 0
                ? "fill-yellow-400"
                : "fill-white"
            }`}
          style={{
            transform: "translate(-50%, -50%)", // keep horizontal
            pointerEvents: "none",
          }}
        >
          {selectedSlice.label ?? "Image"}
        </text> */}

        {/* <g
  transform={`
    rotate(${pointerAngle}, ${cx}, ${cy})
    translate(${outerRadius + 20}, 0)
  `}
>
  <text
    x={0}
    y={0}
    dominantBaseline="middle"
    textAnchor="start"
    className="fill-yellow-400 font-semibold"
  >
    {selectedSlice.label}
  </text>
</g> */}

        <g
          transform={`
    translate(${cx}, ${cy})
    rotate(${pointerAngle})
    translate(${outerRadius + 20}, 10)
  `}
        >
          <text
            transform={`rotate(${-pointerAngle})`}
            dominantBaseline="middle"
            textAnchor={isRightSide ? "start" : "end"}
            className="fill-yellow-400 font-semibold"
          >
            <tspan className="text-lg" x="0" dy="-0.3em">
              {selectedSlice.label}
            </tspan>
            <tspan className="text-sm" x="0" dy="1.2em">
              {selectedSlice.descirption}
            </tspan>
          </text>
        </g>
      </svg>
    </div>
  );
};

export default RadialMediaSelector;
