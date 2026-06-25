import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ZAxis, ReferenceLine } from "recharts";
import { LatentFactor } from "../types";
import { Info, HelpCircle } from "lucide-react";

interface LatentSpaceChartProps {
  latentFactors: LatentFactor[];
}

export default function LatentSpaceChart({ latentFactors }: LatentSpaceChartProps) {
  // Split user vs product factors
  const users = latentFactors.filter(f => f.type === "user");
  const products = latentFactors.filter(f => f.type === "product");

  // Custom Tooltip component
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as LatentFactor;
      return (
        <div className="bg-slate-900 text-white p-3 rounded-xl border border-slate-800 shadow-xl text-xs max-w-xs leading-relaxed">
          <p className="font-bold flex items-center gap-1.5 text-sm mb-1">
            <span className={data.type === "user" ? "text-blue-400" : "text-emerald-400"}>
              {data.type === "user" ? "👤" : "📦"}
            </span>
            {data.name}
          </p>
          <p className="text-slate-300 font-medium capitalize mb-2">Type: {data.type}</p>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 pt-1.5 border-t border-slate-800 text-[11px] font-mono">
            <span>Factor X:</span>
            <span className="text-right text-yellow-300 font-bold">{data.x.toFixed(2)}</span>
            <span>Factor Y:</span>
            <span className="text-right text-amber-400 font-bold">{data.y.toFixed(2)}</span>
          </div>
          <p className="mt-2 text-[10px] text-slate-400 leading-normal italic border-t border-slate-800/50 pt-1.5">
            {data.type === "user" 
              ? "Positioned based on historical rating habits and product affinities."
              : "Positioned based on rated traits from similar user cohorts."}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-2xl border-2 border-slate-300 p-5 shadow-md flex flex-col h-full min-h-[500px]">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-sans font-extrabold text-slate-900 text-base flex items-center gap-2">
            Learned Latent Space Mapping (2D SVD)
          </h3>
          <p className="text-xs text-slate-600 font-medium">
            SGD Matrix Factorization decomposes the ratings matrix into continuous dimensions. Clustered items indicate perceived trait similarities.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[10px] bg-indigo-50 border-2 border-indigo-200 text-indigo-700 px-3 py-1 rounded-md font-bold">
          <Info className="w-3.5 h-3.5" />
          Live SGD Coordinates
        </div>
      </div>

      {/* Axis Interpretation Guide */}
      <div className="grid grid-cols-2 gap-4 bg-amber-50/60 p-3.5 rounded-xl border-2 border-amber-200 text-[11px] mb-4">
        <div>
          <span className="font-extrabold text-amber-900 block mb-0.5">↔️ Horizontal Axis (Factor X)</span>
          <p className="text-slate-700 leading-normal">
            Left (&lt; 0): <span className="text-indigo-700 font-bold">Utilitarian / Design & Technical Craft</span>
            <br />
            Right (&gt; 0): <span className="text-emerald-700 font-bold">Functional Lifestyle / Apparel & Outdoors</span>
          </p>
        </div>
        <div>
          <span className="font-extrabold text-amber-900 block mb-0.5">↕️ Vertical Axis (Factor Y)</span>
          <p className="text-slate-700 leading-normal">
            Bottom (&lt; 0): <span className="text-indigo-700 font-bold">Indoor Focus / Minimalist Academic Comfort</span>
            <br />
            Top (&gt; 0): <span className="text-emerald-700 font-bold">Rugged Wilderness / High-Velocity Activity</span>
          </p>
        </div>
      </div>

      {/* Recharts Canvas Container */}
      <div className="flex-1 w-full min-h-[300px] relative">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis 
              type="number" 
              dataKey="x" 
              name="Factor X" 
              domain={[-2.5, 2.5]} 
              stroke="#94a3b8"
              tickLine={false}
              axisLine={true}
              label={{ value: "Factor X (Technical ── Outdoors)", position: "bottom", offset: 0, fill: "#64748b", fontSize: 11 }}
            />
            <YAxis 
              type="number" 
              dataKey="y" 
              name="Factor Y" 
              domain={[-2.5, 2.5]} 
              stroke="#94a3b8"
              tickLine={false}
              axisLine={true}
              label={{ value: "Factor Y (Indoor ── Active Trail)", angle: -90, position: "insideLeft", offset: -5, fill: "#64748b", fontSize: 11 }}
            />
            <ZAxis type="number" range={[100, 100]} />
            
            {/* Center Reference Lines */}
            <ReferenceLine x={0} stroke="#cbd5e1" strokeDasharray="5 5" />
            <ReferenceLine y={0} stroke="#cbd5e1" strokeDasharray="5 5" />

            <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: "3 3" }} />

            {/* Products Series */}
            <Scatter name="Products" data={products} fill="#10b981">
              {products.map((entry, index) => (
                <Cell 
                  key={`product-cell-${index}`} 
                  fill="#10b981" 
                  stroke="#059669"
                  strokeWidth={1.5}
                  className="cursor-pointer transition-all hover:scale-125"
                />
              ))}
            </Scatter>

            {/* Users Series */}
            <Scatter name="Users" data={users} fill="#3b82f6">
              {users.map((entry, index) => (
                <Cell 
                  key={`user-cell-${index}`} 
                  fill="#3b82f6" 
                  stroke="#2563eb"
                  strokeWidth={2}
                  className="cursor-pointer transition-all hover:scale-125 hover:stroke-blue-800"
                />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>

        {/* Float tags overlaid on the graph for orientation */}
        <div className="absolute top-1 right-2 pointer-events-none text-[9px] font-semibold text-emerald-500 uppercase bg-emerald-50/80 px-1.5 py-0.5 rounded border border-emerald-100">
          🏔️ Rugged Active
        </div>
        <div className="absolute top-1 left-2 pointer-events-none text-[9px] font-semibold text-blue-500 uppercase bg-blue-50/80 px-1.5 py-0.5 rounded border border-blue-100">
          🎮 High-Velocity Tech
        </div>
        <div className="absolute bottom-1 right-2 pointer-events-none text-[9px] font-semibold text-emerald-500 uppercase bg-emerald-50/80 px-1.5 py-0.5 rounded border border-emerald-100">
          🧥 Elegant Cozy
        </div>
        <div className="absolute bottom-1 left-2 pointer-events-none text-[9px] font-semibold text-blue-500 uppercase bg-blue-50/80 px-1.5 py-0.5 rounded border border-blue-100">
          ☕ Quiet Scholar
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-center gap-6 border-t border-slate-100 pt-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded-full bg-blue-500 border-2 border-blue-600 flex items-center justify-center text-[7px] text-white">👤</span>
          <span className="font-semibold text-slate-700">Simulated Users (Blue Dots)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-emerald-600 flex items-center justify-center text-[7px] text-white">📦</span>
          <span className="font-semibold text-slate-700">Catalog Products (Green Dots)</span>
        </div>
      </div>
    </div>
  );
}
