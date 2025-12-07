import { LiquidEffectAnimation } from "../components/LiquidEffectAnimation";

export default function MyPage() {
  return (
<div className="relative w-full h-screen bg-blue-300 flex items-center justify-center">
    <h1 className="text-white text-6xl font-bold">My Content</h1>
    
    {/* This adds the invisible water layer on top */}
    <LiquidEffectAnimation />
</div>
  );
}