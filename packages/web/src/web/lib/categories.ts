// Single source of truth for equipment categories, shared by the landing
// page grid, the diagnostic engine's category picker, and the history page's
// label lookup. Previously this list was duplicated verbatim across three
// files, which risked drifting out of sync as categories were added/edited.
export interface EquipmentCategory {
  id: string;
  label: string;
  desc: string;
  icon: string;
  color: string;
}

export const CATEGORIES: EquipmentCategory[] = [
  { id: "conveyor", label: "CONVEYOR", desc: "Belt stopped, tracking issues, jams", icon: "▶▶", color: "#f5f500" },
  { id: "electrical", label: "ELECTRICAL", desc: "No power, overloads, blown fuses", icon: "⚡", color: "#ff8800" },
  { id: "pneumatic", label: "PNEUMATIC", desc: "Cylinders, solenoids, air pressure", icon: "◎", color: "#00cc44" },
  { id: "drive", label: "VFD / DRIVE", desc: "Fault codes, overcurrent, overtemp", icon: "↻", color: "#3399ff" },
  { id: "sensor", label: "SENSOR", desc: "Proximity, photoelectric, no signal", icon: "◈", color: "#cc44ff" },
  { id: "motor", label: "MOTOR", desc: "Won't start, humming, overheating", icon: "⊕", color: "#ff3333" },
  { id: "hydraulic", label: "HYDRAULIC", desc: "Pressure loss, leaks, slow response", icon: "▽", color: "#ff6600" },
  { id: "plc", label: "PLC / CONTROLS", desc: "Faults, I/O issues, HMI errors", icon: "⊞", color: "#00cccc" },
  { id: "compressor", label: "COMPRESSOR", desc: "Air comp faults, unloader, dryer", icon: "◉", color: "#aaaaff" },
  { id: "pump", label: "PUMP / CIP", desc: "Brine, water, CIP sanitation pumps", icon: "⊗", color: "#00ffcc" },
  { id: "refrigeration", label: "REFRIGERATION", desc: "Blast freezer, chiller, ammonia", icon: "❄", color: "#66ccff" },
  { id: "packaging", label: "PACKAGING", desc: "Sealer, film, vacuum, wrapping", icon: "◫", color: "#ffcc00" },
  { id: "boiler", label: "BOILER / STEAM", desc: "Steam, pressure, burner faults", icon: "☁", color: "#ff9966" },
  { id: "slicer", label: "SLICER / GRINDER", desc: "Meat slicers, grinders, blades", icon: "⌿", color: "#ff6699" },
];

export const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c.label]),
);
