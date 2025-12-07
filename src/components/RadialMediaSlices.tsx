// import React, { useEffect, useRef, useState, useMemo } from "react";

// type SliceContent = {
//   id: string;
//   type: string;
//   src: string;
//   label?: string;
//   description?: string;
// };

// type Props = {
//   size?: number;
//   innerRadius?: number;
//   outerRadius?: number;
//   data: SliceContent[];
//   // control how much we allow "cover" to zoom (higher → more zoom, fewer gaps)
//   // IMPORTANT: this value is interpreted as an *upper cap* on zoom. It will NEVER
//   // be applied if it would make the media smaller than required to fill the bbox.
//   maxCoverLimit?: number;
//   // tiny overscan to fight subpixel gaps (1.0 = none, 1.01 = 1% overscan)
//   overscanEpsilon?: number;
// };

// type BBox = {
//   left: number;
//   top: number;
//   width: number;
//   height: number;
//   cx: number;
//   cy: number;
// };

// const RadialMediaSelector: React.FC<Props> = ({
//   size = 1000,
//   innerRadius = 200,
//   outerRadius = 280,
//   data,
//   // set a reasonable default (>=1). If you set a value < 1 you will likely
//   // create gaps — the code will ignore a cap that would produce gaps.
//   maxCoverLimit = 0.05,
//   overscanEpsilon = 1.01,
// }) => {
//   const cx = size / 2;
//   const cy = size / 2;

//   const sliceAngle = 360 / Math.max(1, data.length);
//   const rad = (deg: number) => (deg * Math.PI) / 180;

//   const [pointerAngle, setPointerAngle] = useState(0);
//   const [hovered, setHovered] = useState(false);

//   // ring rotation state
//   const [ringRotation, setRingRotation] = useState(0);

//   // Selected slice index — account for ringRotation
//   const normalizedAngleForIndex =
//     (((pointerAngle - ringRotation) % 360) + 360) % 360;
//   const selectedIndex = Math.floor(normalizedAngleForIndex / sliceAngle);
//   const selectedSlice = data[selectedIndex];

//   // ---- Create donut slice path ----
//   const createSlicePath = (
//     start: number,
//     end: number,
//     innerR: number,
//     outerR: number
//   ) => {
//     const x1 = cx + outerR * Math.cos(rad(start));
//     const y1 = cy + outerR * Math.sin(rad(start));

//     const x2 = cx + outerR * Math.cos(rad(end));
//     const y2 = cy + outerR * Math.sin(rad(end));

//     const x3 = cx + innerR * Math.cos(rad(end));
//     const y3 = cy + innerR * Math.sin(rad(end));

//     const x4 = cx + innerR * Math.cos(rad(start));
//     const y4 = cy + innerR * Math.sin(rad(start));

//     const largeArc = end - start > 180 ? 1 : 0;

//     return `
//       M ${x1} ${y1}
//       A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2} ${y2}
//       L ${x3} ${y3}
//       A ${innerR} ${innerR} 0 ${largeArc} 0 ${x4} ${y4}
//       Z
//     `;
//   };

//   // ---- Animation via requestAnimationFrame (robust) ----
//   const rafRef = useRef<number | null>(null);
//   const lastTRef = useRef<number | null>(null);
//   const pointerRef = useRef<number>(pointerAngle);
//   const ringRef = useRef<number>(ringRotation);

//   useEffect(() => {
//     pointerRef.current = pointerAngle;
//   }, [pointerAngle]);
//   useEffect(() => {
//     ringRef.current = ringRotation;
//   }, [ringRotation]);

//   useEffect(() => {
//     const pointerSpeed = 0.4; // deg per 30ms equivalent -> scale by dt
//     const ringSpeed = -0.1;

//     const step = (t: number) => {
//       if (lastTRef.current == null) lastTRef.current = t;
//       const dt = t - lastTRef.current;
//       lastTRef.current = t;

//       const pointerDegPerMs = pointerSpeed / 30; // deg per ms
//       const ringDegPerMs = ringSpeed / 30;

//       pointerRef.current = (pointerRef.current + pointerDegPerMs * dt) % 360;
//       ringRef.current = (ringRef.current + ringDegPerMs * dt) % 360;

//       setPointerAngle((p) => {
//         const next = pointerRef.current;
//         if (Math.abs(next - p) > 0.0001) return next;
//         return p;
//       });
//       setRingRotation((r) => {
//         const next = ringRef.current;
//         if (Math.abs(next - r) > 0.0001) return next;
//         return r;
//       });

//       rafRef.current = requestAnimationFrame(step);
//     };

//     rafRef.current = requestAnimationFrame(step);
//     return () => {
//       if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
//       rafRef.current = null;
//       lastTRef.current = null;
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // Drag pointer
//   const svgRef = useRef<SVGSVGElement>(null);

//   const handleMove = (e: React.MouseEvent<SVGSVGElement>) => {
//     const svg = svgRef.current;
//     if (!svg) return;

//     const rect = svg.getBoundingClientRect();
//     const x = e.clientX - rect.left - cx;
//     const y = e.clientY - rect.top - cy;

//     const angle = (Math.atan2(y, x) * 180) / Math.PI;
//     setPointerAngle((angle + 360) % 360);
//     pointerRef.current = (angle + 360) % 360;
//   };

//   const handleDown = (e: React.PointerEvent) => {
//     e.currentTarget.setPointerCapture(e.pointerId);
//   };

//   const isRightSide = pointerAngle >= 270 || pointerAngle <= 90;

//   // Animated radii
//   const animatedInner = hovered ? innerRadius : outerRadius - 2;
//   const animatedOuter = outerRadius;

//   // NEW: hover only inside ring
//   const handleHoverCheck = (e: React.MouseEvent<SVGSVGElement>) => {
//     const svg = svgRef.current;
//     if (!svg) return;

//     const rect = svg.getBoundingClientRect();
//     const x = e.clientX - rect.left - cx;
//     const y = e.clientY - rect.top - cy;

//     const dist = Math.sqrt(x * x + y * y);

//     setHovered(dist >= innerRadius && dist <= outerRadius);
//   };

//   // ---------------------------
//   // Compute a slice bounding box (accurate)
//   // by sampling many points along inner/outer arcs
//   // Accepts innerR and outerR so it respects animated radii
//   // ---------------------------
//   const computeSliceBBox = (
//     start: number,
//     end: number,
//     innerR: number,
//     outerR: number
//   ): BBox => {
//     const radLocal = (d: number) => (d * Math.PI) / 180;
//     const points: { x: number; y: number }[] = [];

//     const steps = Math.max(6, Math.ceil(Math.abs(end - start) / 3)); // sample every ~3deg
//     for (let i = 0; i <= steps; i++) {
//       const a = start + ((end - start) * i) / steps;
//       points.push({
//         x: cx + outerR * Math.cos(radLocal(a)),
//         y: cy + outerR * Math.sin(radLocal(a)),
//       });
//       points.push({
//         x: cx + innerR * Math.cos(radLocal(a)),
//         y: cy + innerR * Math.sin(radLocal(a)),
//       });
//     }

//     const xs = points.map((p) => p.x);
//     const ys = points.map((p) => p.y);
//     const minX = Math.min(...xs);
//     const maxX = Math.max(...xs);
//     const minY = Math.min(...ys);
//     const maxY = Math.max(...ys);

//     return {
//       left: minX,
//       top: minY,
//       width: Math.max(1, maxX - minX),
//       height: Math.max(1, maxY - minY),
//       cx: (minX + maxX) / 2,
//       cy: (minY + maxY) / 2,
//     };
//   };

//   // ---------------------------
//   // Store natural sizes for images/videos per slice id
//   // ---------------------------
//   const [naturalSizes, setNaturalSizes] = useState<
//     Record<string, { width: number; height: number }>
//   >({});

//   const onMediaLoaded = (id: string, w: number, h: number) => {
//     setNaturalSizes((prev) => {
//       const prevVal = prev[id];
//       if (prevVal && prevVal.width === w && prevVal.height === h) return prev;
//       return { ...prev, [id]: { width: w, height: h } };
//     });
//   };

//   // ---------------------------
//   // Helper: compute transform/style for media to best-fit the slice
//   // robust: use coverScale as baseline (guarantees finalW >= bbox.width and finalH >= bbox.height)
//   // then apply a tiny overscan; only apply maxCoverLimit if it is >= coverScale (so it never creates gaps)
//   // ---------------------------

//   const computeMediaStyle = (id: string, bbox: BBox) => {
//     const nat = naturalSizes[id];
//     if (!nat) {
//       // fallback: size to bbox with tiny overscan
//       const w = bbox.width * overscanEpsilon;
//       const h = bbox.height * overscanEpsilon;
//       return {
//         width: w,
//         height: h,
//         left: bbox.cx - w / 2,
//         top: bbox.cy - h / 2,
//       };
//     }

//     const imgW = nat.width;
//     const imgH = nat.height;

//     // coverScale ensures we cover the bbox in at least one axis
//     const coverScale = Math.max(bbox.width / imgW, bbox.height / imgH);
//     // containScale not used as baseline (we want the slice filled), but kept for completeness:
//     const containScale = Math.min(bbox.width / imgW, bbox.height / imgH);

//     // Desired scale starts as coverScale so no gaps
//     let scale = 0.025;

//     // Only apply maxCoverLimit if it's meaningful (>=1). If someone sets a cap lower than
//     // coverScale it would create gaps — so we ignore caps that would create gaps.
//     if (typeof maxCoverLimit === "number" && maxCoverLimit > 0) {
//       // if cap >= coverScale, it can safely limit over-zoom (rare case)
//       if (maxCoverLimit >= coverScale) {
//         scale = Math.min(coverScale, maxCoverLimit);
//       } else {
//         // cap < coverScale -> ignore cap to prevent gaps
//         scale = coverScale;
//       }
//     }

//     console.log(scale);

//     // Apply overscan epsilon to avoid micro-seams
//     const finalW = imgW * scale * overscanEpsilon;
//     const finalH = imgH * scale * overscanEpsilon;

//     const left = bbox.cx - finalW / 2;
//     const top = bbox.cy - finalH / 2;

//     return {
//       width: finalW,
//       height: finalH,
//       left,
//       top,
//     };
//   };

//   const computeImageMediaStyle = (id: string, bbox: BBox) => {
//     const nat = naturalSizes[id];
//     if (!nat) {
//       // fallback: size to bbox with tiny overscan
//       const w = bbox.width * overscanEpsilon;
//       const h = bbox.height * overscanEpsilon;
//       return {
//         width: w,
//         height: h,
//         left: bbox.cx - w / 2,
//         top: bbox.cy - h / 2,
//       };
//     }

//     const imgW = nat.width;
//     const imgH = nat.height;

//     // coverScale ensures we cover the bbox in at least one axis
//     const coverScale = Math.max(bbox.width / imgW, bbox.height / imgH);
//     // containScale not used as baseline (we want the slice filled), but kept for completeness:
//     const containScale = Math.min(bbox.width / imgW, bbox.height / imgH);

//     // Desired scale starts as coverScale so no gaps
//     let imagescale = 0.055;

//     // Only apply maxCoverLimit if it's meaningful (>=1). If someone sets a cap lower than
//     // coverScale it would create gaps — so we ignore caps that would create gaps.
//     // if (typeof maxCoverLimit === "number" && maxCoverLimit > 0) {
//     //   // if cap >= coverScale, it can safely limit over-zoom (rare case)
//     //   if (maxCoverLimit >= coverScale) {
//     //     scale = Math.min(coverScale, maxCoverLimit);
//     //   } else {
//     //     // cap < coverScale -> ignore cap to prevent gaps
//     //     scale = coverScale;
//     //   }
//     // }

//     // Apply overscan epsilon to avoid micro-seams
//     const finalW = imgW * imagescale * overscanEpsilon;
//     const finalH = imgH * imagescale * overscanEpsilon;

//     const left = bbox.cx - finalW / 2;
//     const top = bbox.cy - finalH / 2;

//     return {
//       width: finalW,
//       height: finalH,
//       left,
//       top,
//     };
//   };

//   // Precompute slice paths & bboxes (these depend on animatedInner/Outer)
//   const sliceGeometry = useMemo(() => {
//     return data.map((_, i) => {
//       const start = i * sliceAngle;
//       const end = start + sliceAngle;
//       const path = createSlicePath(start, end, animatedInner, animatedOuter);
//       const bbox = computeSliceBBox(start, end, animatedInner, animatedOuter);
//       return { start, end, path, bbox };
//     });
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [
//     data.length,
//     animatedInner,
//     animatedOuter,
//     size,
//     innerRadius,
//     outerRadius,
//   ]);

//   return (
//     <div className="flex justify-center items-center max-h-screen overflow-hidden">
//       {/* Background media */}
//       <div className="absolute inset-0 -z-10 h-screen w-screen">
//         {selectedSlice.type === "image" ? (
//           <img
//             src={selectedSlice.src}
//             className="w-full h-full object-cover opacity-60"
//             alt={selectedSlice.label || ""}
//           />
//         ) : (
//           <video
//             src={selectedSlice.src}
//             autoPlay
//             loop
//             muted
//             className="w-full h-full object-cover opacity-60"
//           />
//         )}
//       </div>

//       {/* MAIN SVG */}
//       <svg
//         ref={svgRef}
//         width={size}
//         height={size}
//         viewBox={`0 0 ${size} ${size}`}
//         onClick={handleMove}
//         onPointerDown={handleDown}
//         onPointerMove={handleHoverCheck}
//         onMouseLeave={() => setHovered(false)}
//         className="touch-none"
//       >
//         {/* OUTER CIRCLE ALWAYS VISIBLE */}
//         <circle
//           cx={cx}
//           cy={cy}
//           r={outerRadius}
//           className={`stroke-yellow-400  fill-transparent opacity-80 ${
//             hovered ? "stroke-[0.5]" : "stroke-2"
//           } transition-all duration-300`}
//         />

//         {/* rotate whole ring */}
//         <g transform={`rotate(${ringRotation}, ${cx}, ${cy})`}>
//           {/* RING SLICES */}
//           {data.map((item, i) => {
//             const id = `slice-${item.id}`;
//             const { path, bbox } = sliceGeometry[i];
//             const imgStyle = computeImageMediaStyle(item.id, bbox);
//             const style = computeMediaStyle(item.id, bbox);

//             return (
//               <g key={item.id} className="cursor-pointer">
//                 <path
//                   id={id}
//                   d={path}
//                   className={`transition-all duration-300 ease-out cursor-pointer ${
//                     hovered ? "opacity-80 fill-gray-400" : "opacity-0 "
//                   }`}
//                 />

//                 <clipPath id={`clip-${id}`} clipPathUnits="userSpaceOnUse">
//                   <use href={`#${id}`} />
//                 </clipPath>

//                 {/* media-fitting */}
//                 <g
//                   clipPath={`url(#clip-${id})`}
//                   className={`transition-opacity duration-300 ${
//                     hovered ? "opacity-100" : "opacity-0"
//                   }`}
//                 >
//                   <foreignObject x={0} y={0} width={size} height={size}>
//                     <div
//                       style={{
//                         width: size,
//                         height: size,
//                         position: "relative",
//                         pointerEvents: "none",
//                       }}
//                     >
//                       {/* wrapper is positioned at the computed bbox counter-rotated so media stays horizontal */}

//                       {item.type === "image" ? (
//                         <div
//                           style={{
//                             position: "absolute",
//                             left: imgStyle.left,
//                             top: imgStyle.top,
//                             width: imgStyle.width,
//                             height: imgStyle.height,
//                             transform: `rotate(${-ringRotation}deg)`,
//                             transformOrigin: "50% 50%",
//                             willChange: "transform",
//                             overflow: "hidden",
//                           }}
//                         >
//                           <img
//                             src={item.src}
//                             onLoad={(e) => {
//                               const img = e.target as HTMLImageElement;
//                               onMediaLoaded(
//                                 item.id,
//                                 img.naturalWidth || 1,
//                                 img.naturalHeight || 1
//                               );
//                             }}
//                             alt={item.label || ""}
//                             draggable={false}
//                             style={{
//                               width: "100%",
//                               height: "100%",
//                               objectFit: "cover",
//                               imageRendering: "auto",
//                               display: "block",
//                             }}
//                           />
//                         </div>
//                       ) : (
//                         <div
//                           style={{
//                             position: "absolute",
//                             left: style.left,
//                             top: style.top,
//                             width: style.width,
//                             height: style.height,
//                             transform: `rotate(${-ringRotation}deg)`,
//                             transformOrigin: "50% 50%",
//                             willChange: "transform",
//                             overflow: "hidden",
//                           }}
//                         >
//                           <video
//                             src={item.src}
//                             onLoadedMetadata={(e) => {
//                               const v = e.target as HTMLVideoElement;
//                               onMediaLoaded(
//                                 item.id,
//                                 v.videoWidth || 1280,
//                                 v.videoHeight || 720
//                               );
//                             }}
//                             autoPlay
//                             loop
//                             muted
//                             playsInline
//                             style={{
//                               width: "100%",
//                               height: "100%",
//                               objectFit: "cover",
//                               display: "block",
//                             }}
//                           />
//                         </div>
//                       )}
//                     </div>
//                   </foreignObject>
//                 </g>

//                 <path
//                   d={path}
//                   fill="none"
//                   stroke="rgba(255,255,255,0.12)"
//                   strokeWidth={1}
//                 />
//               </g>
//             );
//           })}
//         </g>

//         {/* POINTER */}
//         <line
//           x1={cx + innerRadius * Math.cos(rad(pointerAngle))}
//           y1={cy + innerRadius * Math.sin(rad(pointerAngle))}
//           x2={cx + outerRadius * Math.cos(rad(pointerAngle))}
//           y2={cy + outerRadius * Math.sin(rad(pointerAngle))}
//           stroke="yellow"
//           strokeWidth={0.5}
//           strokeLinecap="round"
//           className="transition-all duration-200"
//         />

//         {/* LABEL */}
//         <g
//           transform={`translate(${cx}, ${cy}) rotate(${pointerAngle}) translate(${
//             outerRadius + 20
//           }, 10)`}
//         >
//           <text
//             transform={`rotate(${-pointerAngle})`}
//             dominantBaseline="middle"
//             textAnchor={isRightSide ? "start" : "end"}
//             className="fill-yellow-400 text-[10px] font-[80]"
//           >
//             <tspan className="text-lg" x="0" dy="-0.3em">
//               {selectedSlice.label}
//             </tspan>
//             <tspan className="text-sm" x="0" dy="1.2em">
//               {selectedSlice.description}
//             </tspan>
//           </text>
//         </g>
//       </svg>
//     </div>
//   );
// };

// export default RadialMediaSelector;

import React, { useEffect, useRef, useState, useMemo } from "react";

type SliceContent = {
  id: string;
  type: string;
  src: string;
  label?: string;
  description?: string;
};

type Props = {
  size?: number;
  innerRadius?: number;
  outerRadius?: number;
  data: SliceContent[];
  maxCoverLimit?: number;
  overscanEpsilon?: number;
};

type BBox = {
  left: number;
  top: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
};

const RadialMediaSelector: React.FC<Props> = ({
  size = 1000,
  innerRadius = 200,
  outerRadius = 280,
  data,
  maxCoverLimit = 0.05,
  overscanEpsilon = 1.01,
}) => {
  const cx = size / 2;
  const cy = size / 2;

  const sliceAngle = 360 / Math.max(1, data.length);
  const rad = (deg: number) => (deg * Math.PI) / 180;

  const [pointerAngle, setPointerAngle] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [ringRotation, setRingRotation] = useState(0);

  // Determine selected index safely
  const normalizedAngleForIndex = (((pointerAngle - ringRotation) % 360) + 360) % 360;
  const rawIndex = Math.floor(normalizedAngleForIndex / sliceAngle);
  const selectedIndex = (rawIndex % data.length + data.length) % data.length;
  const selectedSlice = data[selectedIndex] || data[0];

  // ---- Path Builder ----
  const createSlicePath = (
    start: number,
    end: number,
    innerR: number,
    outerR: number
  ) => {
    const x1 = cx + outerR * Math.cos(rad(start));
    const y1 = cy + outerR * Math.sin(rad(start));
    const x2 = cx + outerR * Math.cos(rad(end));
    const y2 = cy + outerR * Math.sin(rad(end));
    const x3 = cx + innerR * Math.cos(rad(end));
    const y3 = cy + innerR * Math.sin(rad(end));
    const x4 = cx + innerR * Math.cos(rad(start));
    const y4 = cy + innerR * Math.sin(rad(start));
    const largeArc = end - start > 180 ? 1 : 0;

    return `
      M ${x1} ${y1}
      A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2} ${y2}
      L ${x3} ${y3}
      A ${innerR} ${innerR} 0 ${largeArc} 0 ${x4} ${y4}
      Z
    `;
  };

  // ---- Refs for Animation ----
  const rafRef = useRef<number | null>(null);
  const lastTRef = useRef<number | null>(null);

  // Rendered values (what user sees)
  const pointerRef = useRef<number>(pointerAngle);
  const ringRef = useRef<number>(ringRotation);

  // Target values (where we want to go)
  const pointerTargetRef = useRef<number>(pointerAngle);
  const ringTargetRef = useRef<number>(ringRotation);

  useEffect(() => {
    pointerRef.current = pointerAngle;
    pointerTargetRef.current = pointerAngle;
  }, [pointerAngle]);

  useEffect(() => {
    ringRef.current = ringRotation;
    ringTargetRef.current = ringRotation;
  }, [ringRotation]);

  // -------------- TUNABLE CONSTANTS --------------
  const BASE_POINTER_SPEED = 10; // Speed when IDLE
  const BASE_RING_SPEED = -5;  // Speed when IDLE
  
  // How "heavy" the wheel feels. Lower = smoother, more lag.
  // 0.04 is very heavy/smooth.
  const INTERPOLATION_FACTOR = 0.04; 

  // How fast the "Auto Rotate" fades out when you start scrolling
  // 0.2 means it stops very quickly.
  const BLEND_RESPONSIVENESS = 0.2; 
  // ------------------------------------------------

  const basePointerSpeedMagRef = useRef(BASE_POINTER_SPEED);
  const basePointerDirRef = useRef(1);
  const baseRingSpeedMagRef = useRef(Math.abs(BASE_RING_SPEED));
  const baseRingDirRef = useRef(BASE_RING_SPEED < 0 ? -1 : 1);

  const scrollActiveRef = useRef(false);
  const scrollTimeoutRef = useRef<number | null>(null);
  const lastScrollYRef = useRef<number | null>(null);
  const lastTouchYRef = useRef<number | null>(null);

  // 1 = Auto rotate is ON, 0 = Auto rotate is OFF (user is scrolling)
  const baseBlendRef = useRef(1);

  const norm = (a: number) => ((a % 360) + 360) % 360;
  const shortAngleDiff = (from: number, to: number) => {
    const a = norm(from);
    const b = norm(to);
    let diff = b - a;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    return diff;
  };

  // ---- Main Animation Loop ----
  useEffect(() => {
    const step = (t: number) => {
      if (lastTRef.current == null) lastTRef.current = t;
      const dt = t - lastTRef.current;
      lastTRef.current = t;

      // 1. Manage "Auto Rotate" blending
      // If scroll is active, we want baseBlend to go to 0.
      // If scroll is inactive, we want baseBlend to go to 1.
      const targetBaseBlend = scrollActiveRef.current ? 0 : 1;
      
      // Interpolate the blend value
      baseBlendRef.current += (targetBaseBlend - baseBlendRef.current) * BLEND_RESPONSIVENESS;

      // 2. Calculate Automatic Movement (only exists if baseBlend > 0)
      const basePointerContribution =
        basePointerDirRef.current * basePointerSpeedMagRef.current * baseBlendRef.current;
      const baseRingContribution =
        baseRingDirRef.current * baseRingSpeedMagRef.current * baseBlendRef.current;

      const pointerDegPerMs = basePointerContribution / 30;
      const ringDegPerMs = baseRingContribution / 30;

      // 3. Advance Targets based ONLY on Auto-Rotate
      // (Scroll updates targets directly in the event handler, not here)
      pointerTargetRef.current += pointerDegPerMs * dt;
      ringTargetRef.current += ringDegPerMs * dt;

      // 4. Smoothly move Rendered Ref toward Target Ref
      // This applies to both Auto-Rotate AND Scroll inputs.
      const pDiff = shortAngleDiff(pointerRef.current, pointerTargetRef.current);
      pointerRef.current = norm(pointerRef.current + pDiff * INTERPOLATION_FACTOR);

      const rDiff = shortAngleDiff(ringRef.current, ringTargetRef.current);
      ringRef.current = norm(ringRef.current + rDiff * INTERPOLATION_FACTOR);

      // 5. Update React State
      setPointerAngle((p) => {
        const next = pointerRef.current;
        if (Math.abs(shortAngleDiff(p, next)) > 0.0001) return next;
        return p;
      });
      setRingRotation((r) => {
        const next = ringRef.current;
        if (Math.abs(shortAngleDiff(r, next)) > 0.0001) return next;
        return r;
      });

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTRef.current = null;
    };
  }, []);

  // ---- Scroll Logic ----
  useEffect(() => {
    const clearScrollTimeout = () => {
      if (scrollTimeoutRef.current != null) {
        window.clearTimeout(scrollTimeoutRef.current);
        scrollTimeoutRef.current = null;
      }
    };

    const onScrollEndScheduled = () => {
      clearScrollTimeout();
      // Wait 250ms after last scroll event before turning Auto-Rotate back on
      scrollTimeoutRef.current = window.setTimeout(() => {
        scrollActiveRef.current = false;
        setHovered(false);
        scrollTimeoutRef.current = null;
      }, 250);
    };

    const applyScrollNudge = (sign: number, intensity: number) => {
      // --- SLOW SCROLL SETTING ---
      // A small multiplier (0.6) means you have to scroll A LOT to move the ring slightly.
      // This prevents "fast paced" transitions.
      const SLOW_SCROLL_MULTIPLIER = 50; 
      
      const nudge = Math.min(60, intensity * SLOW_SCROLL_MULTIPLIER);

      // Move the TARGET, not the rendered ref. 
      // The RAF loop will smooth this out via INTERPOLATION_FACTOR.
      ringTargetRef.current = norm(ringTargetRef.current + sign * nudge+20);
      pointerTargetRef.current = norm(pointerTargetRef.current - sign * nudge);

      // Force React update implicitly via the RAF loop, no manual set needed here
    };

    const onWheel = (e: WheelEvent) => {
      scrollActiveRef.current = true; // STOP Auto-Rotate immediately
      setHovered(true);

      const intensity = Math.min(10, Math.abs(e.deltaY) / 100);
      const sign = Math.sign(e.deltaY) || 1;
      
      applyScrollNudge(sign, intensity);
      onScrollEndScheduled();
    };

    const onScroll = () => {
      const y = window.scrollY;
      const prev = lastScrollYRef.current;
      let sign = 1;
      if (prev != null) sign = Math.sign(y - prev) || 1;
      lastScrollYRef.current = y;

      scrollActiveRef.current = true; // STOP Auto-Rotate immediately
      setHovered(true);

      applyScrollNudge(sign, 1.5); // Fixed small nudge for scrollbar dragging
      onScrollEndScheduled();
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches && e.touches.length) {
        lastTouchYRef.current = e.touches[0].clientY;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!e.touches || e.touches.length === 0) return;
      const currentY = e.touches[0].clientY;
      const prev = lastTouchYRef.current;
      let delta = 0;
      if (prev != null) delta = prev - currentY;
      lastTouchYRef.current = currentY;

      const sign = Math.sign(delta) || 1;
      const intensity = Math.min(10, Math.abs(delta) / 30);
      
      scrollActiveRef.current = true; // STOP Auto-Rotate immediately
      setHovered(true);

      applyScrollNudge(sign, intensity);
      onScrollEndScheduled();
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      clearScrollTimeout();
    };
  }, []);

  const svgRef = useRef<SVGSVGElement>(null);

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const inv = ctm.inverse();
    const svgP = pt.matrixTransform(inv);

    const x = svgP.x - cx;
    const y = svgP.y - cy;
    const angle = (Math.atan2(y, x) * 180) / Math.PI;
    const a = norm(angle + 360);

    // Direct click interaction
    pointerTargetRef.current = a;
    
    // Slight immediate nudge for click responsiveness, but let loop handle most of it
    const immediateFrac = 0.2;
    const pDiff = shortAngleDiff(pointerRef.current, pointerTargetRef.current);
    pointerRef.current = norm(pointerRef.current + pDiff * immediateFrac);
    setPointerAngle(pointerRef.current);
  };

  const handleDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const isRightSide = pointerAngle >= 270 || pointerAngle <= 90;

  const animatedInner = hovered ? innerRadius : outerRadius - 2;
  const animatedOuter = outerRadius;

  const handleHoverCheck = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;

    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const inv = ctm.inverse();
    const svgP = pt.matrixTransform(inv);

    const x = svgP.x - cx;
    const y = svgP.y - cy;
    const dist = Math.hypot(x, y);

    const enterOuter = outerRadius - 4;
    const leaveOuter = outerRadius + 12;

    if (!hovered) {
      if (dist <= enterOuter) {
        setHovered(true);
      }
    } else {
      if (dist > leaveOuter) {
        if (!scrollActiveRef.current) setHovered(false);
      }
    }
  };

  const [naturalSizes, setNaturalSizes] = useState<
    Record<string, { width: number; height: number }>
  >({});

  const onMediaLoaded = (id: string, w: number, h: number) => {
    setNaturalSizes((prev) => {
      const prevVal = prev[id];
      if (prevVal && prevVal.width === w && prevVal.height === h) return prev;
      return { ...prev, [id]: { width: w, height: h } };
    });
  };

  const computeSliceBBox = (
    start: number,
    end: number,
    innerR: number,
    outerR: number
  ): BBox => {
    const radLocal = (d: number) => (d * Math.PI) / 180;
    const points: { x: number; y: number }[] = [];
    const steps = Math.max(6, Math.ceil(Math.abs(end - start) / 3));
    for (let i = 0; i <= steps; i++) {
      const a = start + ((end - start) * i) / steps;
      points.push({
        x: cx + outerR * Math.cos(radLocal(a)),
        y: cy + outerR * Math.sin(radLocal(a)),
      });
      points.push({
        x: cx + innerR * Math.cos(radLocal(a)),
        y: cy + innerR * Math.sin(radLocal(a)),
      });
    }
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    return {
      left: minX,
      top: minY,
      width: Math.max(1, maxX - minX),
      height: Math.max(1, maxY - minY),
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
    };
  };

  const computeMediaStyle = (id: string, bbox: BBox) => {
    const nat = naturalSizes[id];
    if (!nat) {
      const w = bbox.width * overscanEpsilon;
      const h = bbox.height * overscanEpsilon;
      return { width: w, height: h, left: bbox.cx - w / 2, top: bbox.cy - h / 2 };
    }

    const imgW = nat.width;
    const imgH = nat.height;
    const coverScale = Math.max(bbox.width / imgW, bbox.height / imgH);
    let scale = coverScale;
    if (typeof maxCoverLimit === "number" && maxCoverLimit > 0) {
      if (maxCoverLimit >= coverScale) scale = Math.min(coverScale, maxCoverLimit);
      else scale = coverScale;
    }
    const finalW = imgW * scale * overscanEpsilon;
    const finalH = imgH * scale * overscanEpsilon;
    const left = bbox.cx - finalW / 2;
    const top = bbox.cy - finalH / 2;
    return { width: finalW, height: finalH, left, top };
  };

  const computeImageMediaStyle = (id: string, bbox: BBox) => {
    const nat = naturalSizes[id];
    if (!nat) {
      const w = bbox.width * overscanEpsilon;
      const h = bbox.height * overscanEpsilon;
      return { width: w, height: h, left: bbox.cx - w / 2, top: bbox.cy - h / 2 };
    }
    const imgW = nat.width;
    const imgH = nat.height;
    const imagescale = 0.055;
    const finalW = imgW * imagescale * overscanEpsilon;
    const finalH = imgH * imagescale * overscanEpsilon;
    const left = bbox.cx - finalW / 2;
    const top = bbox.cy - finalH / 2;
    return { width: finalW, height: finalH, left, top };
  };

  const sliceGeometry = useMemo(() => {
    return data.map((_, i) => {
      const start = i * sliceAngle;
      const end = start + sliceAngle;
      const path = createSlicePath(start, end, animatedInner, animatedOuter);
      const bbox = computeSliceBBox(start, end, animatedInner, animatedOuter);
      return { start, end, path, bbox };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.length, hovered, size, innerRadius, outerRadius]);

  if (!selectedSlice) return null;

  return (
    <div className="flex justify-center items-center max-h-screen overflow-hidden">
      <div className="absolute inset-0 -z-10 h-screen w-screen">
        {selectedSlice.type === "image" ? (
          <img
            src={selectedSlice.src}
            className="w-full h-full object-cover opacity-60 transition-all duration-500 ease-in-out"
            alt={selectedSlice.label || ""}
          />
        ) : (
          <video
            src={selectedSlice.src}
            autoPlay
            loop
            muted
            className="w-full h-full object-cover opacity-60 transition-all duration-500 ease-in-out"
          />
        )}
      </div>

      <div style={{ transform: hovered ? "scale(1.2)" : "scale(1)", transition: "transform 240ms" }}>
        <svg
          ref={svgRef}
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          onPointerUp={handlePointerUp}
          onPointerDown={handleDown}
          onPointerMove={handleHoverCheck}
          onMouseLeave={() => {
            if (!scrollActiveRef.current) setHovered(false);
          }}
          className="touch-none"
        >
          <circle
            cx={cx}
            cy={cy}
            r={outerRadius}
            className={`stroke-yellow-400 fill-transparent opacity-80 ${hovered ? "stroke-[0.5]" : "stroke-3"}`}
          />

          <g transform={`rotate(${ringRotation}, ${cx}, ${cy})`}>
            {data.map((item, i) => {
              const id = `slice-${item.id}`;
              const { path, bbox } = sliceGeometry[i];
              const imgStyle = computeImageMediaStyle(item.id, bbox);
              const style = computeMediaStyle(item.id, bbox);

              return (
                <g key={item.id} className="cursor-pointer">
                  <path
                    id={id}
                    d={path}
                    className={`transition-all duration-300 ease-out cursor-pointer ${hovered ? "opacity-80 fill-gray-400" : "opacity-0"}`}
                  />

                  <clipPath id={`clip-${id}`} clipPathUnits="userSpaceOnUse">
                    <use href={`#${id}`} />
                  </clipPath>

                  <g clipPath={`url(#clip-${id})`} className={`transition-opacity duration-300 ${hovered ? "opacity-100" : "opacity-0"}`}>
                    <foreignObject x={0} y={0} width={size} height={size}>
                      <div style={{ width: size, height: size, position: "relative", pointerEvents: "none" }}>
                        {item.type === "image" ? (
                          <div
                            style={{
                              position: "absolute",
                              left: imgStyle.left,
                              top: imgStyle.top,
                              width: imgStyle.width,
                              height: imgStyle.height,
                              transform: `rotate(${-ringRotation}deg)`,
                              transformOrigin: "50% 50%",
                              willChange: "transform",
                              overflow: "hidden",
                            }}
                          >
                            <img
                              src={item.src}
                              onLoad={(e) => {
                                const img = e.target as HTMLImageElement;
                                onMediaLoaded(item.id, img.naturalWidth || 1, img.naturalHeight || 1);
                              }}
                              alt={item.label || ""}
                              draggable={false}
                              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                            />
                          </div>
                        ) : (
                          <div
                            style={{
                              position: "absolute",
                              left: style.left,
                              top: style.top,
                              width: style.width,
                              height: style.height,
                              transform: `rotate(${-ringRotation}deg)`,
                              transformOrigin: "50% 50%",
                              willChange: "transform",
                              overflow: "hidden",
                            }}
                          >
                            <video
                              src={item.src}
                              onLoadedMetadata={(e) => {
                                const v = e.target as HTMLVideoElement;
                                onMediaLoaded(item.id, v.videoWidth || 1280, v.videoHeight || 720);
                              }}
                              autoPlay
                              loop
                              muted
                              playsInline
                              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                            />
                          </div>
                        )}
                      </div>
                    </foreignObject>
                  </g>

                  <path d={path} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={1} />
                </g>
              );
            })}
          </g>

          <line
            x1={cx + innerRadius * Math.cos(rad(pointerAngle))}
            y1={cy + innerRadius * Math.sin(rad(pointerAngle))}
            x2={cx + outerRadius * Math.cos(rad(pointerAngle))}
            y2={cy + outerRadius * Math.sin(rad(pointerAngle))}
            stroke="yellow"
            strokeWidth={0.5}
            strokeLinecap="round"
            className="transition-all duration-200"
          />

          <g transform={`translate(${cx}, ${cy}) rotate(${pointerAngle}) translate(${outerRadius + 20}, 10)`}>
            <text transform={`rotate(${-pointerAngle})`} dominantBaseline="middle" textAnchor={isRightSide ? "start" : "end"} className="fill-yellow-400 text-[10px] font-[80]">
              <tspan className="text-lg" x="0" dy="-0.3em">
                {selectedSlice.label}
              </tspan>
              <tspan className="text-sm" x="0" dy="1.2em">
                {selectedSlice.description}
              </tspan>
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
};

export default RadialMediaSelector;




