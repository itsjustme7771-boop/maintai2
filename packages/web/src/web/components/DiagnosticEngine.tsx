import { useState, useEffect, useRef } from "react";
import { useCustomer } from "autumn-js/react";
import { authClient } from "@/lib/auth";
import { Link } from "wouter";

interface Manual {
  id: string;
  filename: string;
  createdAt: number;
  charCount: number;
}

async function fetchUserRole(): Promise<string> {
  try {
    const res = await fetch("/api/me", { credentials: "include" });
    if (!res.ok) return "member";
    const data = await res.json() as { role?: string };
    return data.role ?? "member";
  } catch { return "member"; }
}

async function fetchManuals(): Promise<Manual[]> {
  try {
    const res = await fetch("/api/manuals", { credentials: "include" });
    if (!res.ok) return [];
    return await res.json() as Manual[];
  } catch { return []; }
}

interface DiagnosticResult {
  safety: string[];
  loto: boolean;
  causes: { rank: number; title: string; detail: string }[];
  quickChecks: { visual: string[]; audible: string[]; sensory: string[] };
  steps: string[];
  followUp: string[];
  aiPowered?: boolean;
  manualUsed?: boolean;
}

const CATEGORIES = [
  { id: "conveyor", label: "CONVEYOR", icon: "▶▶", desc: "Belt, chain, belt jams" },
  { id: "electrical", label: "ELECTRICAL", icon: "⚡", desc: "Power, overloads, fuses" },
  { id: "pneumatic", label: "PNEUMATIC", icon: "◎", desc: "Cylinders, solenoids, air" },
  { id: "drive", label: "VFD / DRIVE", icon: "↻", desc: "Fault codes, overcurrent" },
  { id: "sensor", label: "SENSOR", icon: "◈", desc: "Prox, photoelectric, signal" },
  { id: "motor", label: "MOTOR", icon: "⊕", desc: "Won't start, hum, heat" },
  { id: "hydraulic", label: "HYDRAULIC", icon: "▽", desc: "Pressure loss, leaks" },
  { id: "plc", label: "PLC / CONTROLS", icon: "⊞", desc: "Faults, I/O, HMI errors" },
  { id: "compressor", label: "COMPRESSOR", icon: "◉", desc: "Air comp faults, unload" },
  { id: "pump", label: "PUMP / CIP", icon: "⊗", desc: "Brine, water, CIP pumps" },
  { id: "refrigeration", label: "REFRIGERATION", icon: "❄", desc: "Blast freezer, chiller" },
  { id: "packaging", label: "PACKAGING", icon: "◫", desc: "Sealers, film, wrapping" },
  { id: "boiler", label: "BOILER / STEAM", icon: "☁", desc: "Steam, pressure, burner" },
  { id: "slicer", label: "SLICER / GRINDER", icon: "⌿", desc: "Meat slicer, grinder" },
];

function getDiagnosis(symptom: string, category: string): DiagnosticResult {
  const s = symptom.toLowerCase();
  const c = category.toLowerCase();

  if ((c === "conveyor" || s.includes("conveyor")) && (s.includes("not moving") || s.includes("stopped") || s.includes("won't start") || s.includes("dead"))) {
    return {
      loto: false,
      safety: ["Verify area is clear of personnel before attempting restart", "Do NOT reach into conveyor while troubleshooting", "Watch for stored product tension on belt", "Post-sanitation: verify all guards are reinstalled before energizing"],
      causes: [
        { rank: 1, title: "Disconnect switch OFF or E-stop active", detail: "Most common post-sanitation failure in food plants. Check all E-stops pulled out and disconnect is ON." },
        { rank: 2, title: "Overload tripped or fuse blown", detail: "Overload relay tripped due to jam or phase loss. Check MCC/panel for tripped OL or blown fuse." },
        { rank: 3, title: "Safety circuit / guard interlock open", detail: "Guard door, pull cord, or light curtain not made up after sanitation. PLC will block start command." },
      ],
      quickChecks: {
        visual: ["Confirm disconnect handle is in ON position", "Check all E-stop buttons — pull/reset any that are pushed in", "Look for product jam under belt or at head/tail pulley", "Verify all guard doors reinstalled and fully latched post-sanitation", "Check MCC overload — look for tripped indicator light"],
        audible: ["Listen for motor hum when start is pressed", "Listen for contactor click in panel when start is pressed"],
        sensory: ["Smell for burnt motor windings or overheated wiring", "Feel motor housing for excessive heat (if safe — back of hand only)"],
      },
      steps: [
        "Check all E-stop buttons along the line — pull/twist to reset each one",
        "Verify main disconnect handle is in the ON position",
        "Open MCC panel — check overload relay. If tripped, press reset button",
        "Check fuses with meter — verify continuity on all fuses",
        "Check PLC I/O — confirm start signal input is ON when button is pressed",
        "Verify PLC output to contactor is commanding ON",
        "Check voltage at motor terminals — should match nameplate (230V or 460V)",
        "If voltage present at motor but no rotation — motor may be failed. Megger test windings",
        "If safety circuit: trace the safety relay chain — check each interlock input light on safety relay",
      ],
      followUp: ["Is the PLC start input light ON when button is pressed?", "Is the contactor energizing (clicking)?", "What is the voltage at L1/L2/L3 on the disconnect?"],
    };
  }

  if (c === "motor" || (s.includes("motor") && (s.includes("not run") || s.includes("won't start") || s.includes("dead") || s.includes("no run")))) {
    return {
      loto: true,
      safety: ["Apply LOTO before accessing motor terminals", "Do NOT touch motor terminals without verifying zero voltage with a meter", "Motors may be hot — back-of-hand test only", "In wet food plant environment — assume water ingress in terminal box after washdown"],
      causes: [
        { rank: 1, title: "Overload relay tripped", detail: "Most common cause. Check MCC overload indicator. Reset and monitor amp draw." },
        { rank: 2, title: "No power to starter / blown fuse", detail: "Phase loss, blown fuse, or failed contactor. Measure voltage at all 3 phases." },
        { rank: 3, title: "Mechanical binding / jam", detail: "Motor may be trying to start but mechanically locked. Try rotating shaft by hand (after LOTO)." },
      ],
      quickChecks: {
        visual: ["Check overload relay indicator light in MCC", "Look for blown fuse indicator on fuse block", "Check contactor — look for burnt/melted contacts", "Inspect motor terminal box for water/moisture post-washdown"],
        audible: ["Listen for humming at motor (has voltage but mechanically jammed)", "Listen for contactor energizing in panel"],
        sensory: ["Smell for burnt windings", "Feel motor body for abnormal heat"],
      },
      steps: [
        "Check and reset overload relay in MCC if tripped",
        "Measure voltage at L1, L2, L3 on contactor — verify all 3 phases present",
        "Measure voltage at T1, T2, T3 (load side) when contactor is closed",
        "Check fuses — use meter to verify continuity",
        "Inspect contactor contacts for pitting or burning",
        "Apply LOTO — try rotating motor shaft by hand to check for mechanical bind",
        "Open motor terminal box — check for moisture/water from washdown. Dry and re-seal.",
        "Check motor nameplate amps vs. actual running amps with clamp meter",
        "Megger test motor windings if voltage is present but motor won't turn",
        "Replace contactor or motor if confirmed failed",
      ],
      followUp: ["Is the overload relay tripped?", "What is the voltage reading at L1/L2/L3?", "Does the motor hum when voltage is applied?", "Was washdown done recently?"],
    };
  }

  if (c === "drive" || s.includes("vfd") || s.includes("drive") || s.includes("fault code") || s.includes("inverter")) {
    return {
      loto: false,
      safety: ["VFD capacitors hold charge for 5+ minutes after power OFF — do NOT open drive until discharge light goes out", "Verify drive display is dead before opening enclosure", "High voltage present — do NOT probe inside drive without proper PPE", "Food plant washdown: check enclosure seal integrity before restart"],
      causes: [
        { rank: 1, title: "Overcurrent / overload fault (OC / OL)", detail: "Load too heavy, mechanical jam, or motor windings degraded. Most common VFD fault in food plants — often after product buildup." },
        { rank: 2, title: "Ground fault (GF)", detail: "Motor winding to ground fault. Very common in food plants after washdown. Megger test motor before restarting." },
        { rank: 3, title: "Overheat fault (OH)", detail: "Drive cooling fan failed or enclosure vents blocked. Check fan operation and clean filters." },
      ],
      quickChecks: {
        visual: ["Read fault code on VFD display — write it down exactly", "Check drive cooling fan — is it spinning?", "Inspect drive enclosure seal — any moisture ingress from washdown?", "Look for burnt smell or discoloration inside enclosure"],
        audible: ["Listen for cooling fan running", "Listen for unusual motor noise during run"],
        sensory: ["Feel drive enclosure — excessive heat indicates cooling failure", "Smell for burnt components"],
      },
      steps: [
        "Read and record exact fault code from VFD display",
        "Press RESET — attempt one restart and observe",
        "If OC/OL fault: check for mechanical jam, measure motor amp draw",
        "If GF fault: apply LOTO, disconnect motor leads, Megger test all 3 phases to ground — common post-washdown",
        "If OH fault: check drive cooling fan, clean air filters, verify enclosure temp",
        "Check drive enclosure gasketing — water intrusion from washdown causes GF faults",
        "If fault clears but returns: monitor amp draw with clamp meter during run",
        "Check input voltage — verify all 3 phases at drive input terminals",
        "Contact drive manufacturer tech support with exact fault code if unresolved",
      ],
      followUp: ["What is the exact fault code on the display?", "Does the fault clear on reset?", "Was washdown performed recently?", "What is the amp draw vs. motor nameplate FLA?"],
    };
  }

  if (c === "sensor" || s.includes("sensor") || s.includes("prox") || s.includes("not detect") || s.includes("missing signal")) {
    return {
      loto: false,
      safety: ["Verify equipment is in safe state before reaching near moving parts", "Do not adjust sensors on live equipment near pinch points without guarding", "In food plants — sensors may be covered in product residue or caustic/acid cleaner"],
      causes: [
        { rank: 1, title: "Dirty lens / face — product buildup or cleaner residue", detail: "Most common in food plants. Product, caustic, or acid cleaner on sensor face blocks detection. Clean gently." },
        { rank: 2, title: "Sensor misaligned — moved during sanitation", detail: "Bracket shifted or sensor knocked during washdown. Realign to target." },
        { rank: 3, title: "Sensor failed or wiring connector pulled loose", detail: "Wiring connector pulled during sanitation, or sensor failed from water ingress. Check LED indicator." },
      ],
      quickChecks: {
        visual: ["Check sensor LED indicator — is it ON when target is present?", "Look for product/grease buildup on sensor face", "Check for caustic or acid cleaner residue — wipe with dry cloth", "Verify sensor cable connector is fully seated and locked", "Check for physical damage from washdown hose impact"],
        audible: [],
        sensory: ["Feel sensor cable — tug gently to check if it pulls free from connector"],
      },
      steps: [
        "Check sensor LED indicator light — ON = detecting, OFF = not detecting",
        "Wipe sensor face with dry cloth — remove product buildup, cleaner residue (no solvent on optical sensors)",
        "Check PLC input channel light for this sensor — should match sensor LED",
        "Loosen mounting bracket and realign sensor to target — tighten and retest",
        "Check sensor cable — verify connector is fully clicked in at both ends",
        "Measure voltage at sensor: Brown = 24VDC+, Blue = 0V, Black = signal output",
        "If signal wire shows ~24V with target present — sensor is working, check PLC input card",
        "Swap with known-good sensor if available to confirm failure",
        "Replace sensor if confirmed dead — use IP69K rated sensor for washdown zones",
      ],
      followUp: ["Is the sensor LED indicator light ON?", "What does the PLC input channel light show?", "Was the sensor recently cleaned with caustic or acid?", "Is this sensor in a direct washdown zone?"],
    };
  }

  if (c === "pneumatic" || s.includes("air") || s.includes("cylinder") || s.includes("pneumatic") || s.includes("solenoid") || s.includes("actuator")) {
    return {
      loto: false,
      safety: ["BLEED all air pressure before disconnecting any pneumatic lines", "Cylinders under load can move violently when lines are disconnected", "Verify zero pressure with gauge before working on valves or cylinders", "In food plant: nitrogen purge zones — confirm safe atmosphere before working"],
      causes: [
        { rank: 1, title: "Air lines reconnected incorrectly after sanitation", detail: "#1 post-sanitation failure in food plants. Lines swapped = cylinder moves wrong direction or not at all." },
        { rank: 2, title: "Solenoid valve failed or coil burned out", detail: "Solenoid not shifting. Check coil voltage and mechanical manual override. Food plant caustic exposure can corrode coil." },
        { rank: 3, title: "Insufficient air pressure / regulator issue", detail: "Pressure below minimum operating pressure. Check regulator gauge and supply pressure." },
      ],
      quickChecks: {
        visual: ["Check air pressure gauge on unit regulator — minimum typically 60-80 PSI", "Look for disconnected, kinked, or swapped air lines post-sanitation", "Check solenoid valve LED indicator if present", "Look for visible air leaks — listen for hissing", "Check for caustic/water in solenoid valve body"],
        audible: ["Listen for air leaks at fittings, lines, or valve body", "Listen for solenoid clicking when energized"],
        sensory: ["Feel for air flow at exhaust ports — indicates cylinder is moving"],
      },
      steps: [
        "Check supply air pressure at main regulator — verify correct pressure (60-100 PSI typical)",
        "Check solenoid valve LED or indicator — should illuminate when PLC output is ON",
        "Check PLC output light for solenoid — confirm PLC is commanding it ON",
        "Measure 24VDC at solenoid coil pins when output is commanded ON",
        "Try manual override button on solenoid valve body — cylinder should move",
        "If manual override works but electrical does not — coil is failed, replace solenoid coil",
        "If cylinder moves wrong direction — swap the two pilot air lines (A and B ports)",
        "Check cylinder for internal seal failure — food-grade seals may degrade from CIP chemicals",
        "Bleed system, disconnect cylinder and check for rod seal leakage",
      ],
      followUp: ["What is the air pressure at the unit regulator?", "Does the solenoid click or light up when commanded?", "Does the cylinder work on manual override?", "Was CIP/sanitation run recently?"],
    };
  }

  if (c === "pump" || s.includes("pump") || s.includes("cip") || s.includes("brine") || s.includes("water pump")) {
    return {
      loto: true,
      safety: ["Apply LOTO before working on pump — risk of entanglement with impeller", "Brine/CIP pumps may contain caustic/acid — verify chemical identity before opening", "Bleed pressure from system before disconnecting any fittings", "Wear appropriate PPE — chemical splash protection for CIP systems"],
      causes: [
        { rank: 1, title: "Mechanical seal failed — leak at shaft", detail: "Most common pump failure in wet food plant environments. Seal degrades from caustic cleaners. Look for spray/drip at shaft seal area." },
        { rank: 2, title: "Cavitation — insufficient inlet flow", detail: "Pump cavitating: loud rattling/grinding noise, low pressure output. Check suction strainer for blockage." },
        { rank: 3, title: "Motor tripped on overload", detail: "Pump seized or running dry. Check overload relay, verify strainer is clear and tank has product." },
      ],
      quickChecks: {
        visual: ["Look for leak at pump shaft seal — dripping or spray at shaft entry point", "Check suction strainer — remove and inspect for blockage", "Check tank level — pump may be running dry", "Look for overload indicator in MCC"],
        audible: ["Listen for cavitation noise — loud chattering/grinding from pump body", "Listen for motor humming without pump turning (seized impeller)"],
        sensory: ["Feel pump body for heat — overheating indicates dry run or blocked flow"],
      },
      steps: [
        "Check motor overload relay in MCC — reset if tripped",
        "Verify tank/supply vessel has adequate level — pump may be starved",
        "Remove and clean suction strainer — product debris common in food plants",
        "Check pump discharge pressure — compare to spec",
        "Apply LOTO — inspect pump shaft seal for leakage",
        "Check impeller for blockage — product, bone, or fat buildup can jam impeller",
        "Verify pump rotation direction — check motor rotation (wrong direction after rewire = low pressure)",
        "For CIP pump: check that all valves in CIP circuit are in correct position",
        "Replace mechanical seal if confirmed leaking — use food-grade NSF-rated seal material",
      ],
      followUp: ["Is there a visible leak at the pump shaft?", "What is the discharge pressure reading?", "Is the suction strainer clear?", "Is the motor overload tripped?"],
    };
  }

  if (c === "refrigeration" || s.includes("freezer") || s.includes("chiller") || s.includes("refriger") || s.includes("ammonia") || s.includes("temp rising")) {
    return {
      loto: true,
      safety: ["AMMONIA HAZARD — if ammonia smell detected, evacuate immediately and activate plant emergency response", "Do NOT enter freezer or chiller alone — confined space / cold stress protocols apply", "Apply LOTO before working on refrigeration equipment — high-pressure refrigerant", "Use appropriate PPE including cold-rated gloves and face protection"],
      causes: [
        { rank: 1, title: "Evaporator coils iced over — blocked airflow", detail: "Most common cause of rising temp in blast freezers. Coils ice up from product moisture. Needs defrost cycle." },
        { rank: 2, title: "Condenser fan motor failed", detail: "Condenser fan not running — head pressure rises, system trips on high head pressure." },
        { rank: 3, title: "Low refrigerant charge / ammonia leak", detail: "System losing capacity. Check suction pressure vs. spec. Report any ammonia odor immediately." },
      ],
      quickChecks: {
        visual: ["Check evaporator coils — visible ice buildup?", "Verify condenser fan motors are running", "Check system sight glass — bubbles indicate low refrigerant", "Look at suction and discharge pressure gauges", "Check defrost timer/controller — is defrost cycle running?"],
        audible: ["Listen for condenser fans — all running?", "Listen for compressor running — unusual noise?"],
        sensory: ["ANY ammonia smell = evacuate immediately — do not troubleshoot, activate PSM emergency response"],
      },
      steps: [
        "Check room temperature vs. setpoint — how far off is it?",
        "Inspect evaporator coils — if iced over, initiate manual defrost cycle",
        "Verify all evaporator and condenser fan motors are running",
        "Check compressor suction and discharge pressures — compare to design spec",
        "Check sight glass — bubbles indicate low refrigerant",
        "Verify expansion valve/TXV is functioning — check superheat",
        "Check condenser coil — is it clean? Dirty condenser = high head pressure",
        "Review defrost schedule — may need more frequent defrost for high-load periods",
        "Notify refrigeration contractor if ammonia charge issue suspected — PSM process required",
      ],
      followUp: ["What is the current room temp vs. setpoint?", "Are evaporator coils iced over?", "Are all fan motors running?", "What are the suction and discharge pressures?"],
    };
  }

  if (c === "compressor" || s.includes("compressor") || s.includes("air comp") || s.includes("no air")) {
    return {
      loto: false,
      safety: ["Do NOT work on pressurized components — bleed down to zero before opening any air system", "Compressor tanks hold lethal stored energy — verify pressure gauge reads zero before any disassembly", "Hot compressor heads — allow to cool before touching"],
      causes: [
        { rank: 1, title: "Air dryer/separator fault — water in air lines", detail: "Food plant compressors must produce dry air. Saturated dryer causes water downstream, sensor failures, solenoid damage." },
        { rank: 2, title: "Low oil level / thermal overload", detail: "Compressor shuts down on thermal overload from low oil or inadequate cooling." },
        { rank: 3, title: "Pressure switch fault — not starting", detail: "Pressure switch failed or set incorrectly. Compressor won't start at correct cut-in pressure." },
      ],
      quickChecks: {
        visual: ["Check oil sight glass — oil at correct level?", "Check air dryer status LEDs — any fault indicators?", "Look for water accumulation at drain points", "Check system pressure gauge — at, below, or above normal operating pressure?", "Look at compressor control panel for fault codes"],
        audible: ["Listen for compressor running — is motor turning on?", "Listen for air leaks in distribution piping"],
        sensory: ["Feel air lines at point of use — is air damp? Indicates dryer failure"],
      },
      steps: [
        "Check system pressure — if below cut-in pressure, verify pressure switch setpoint",
        "Check oil level at sight glass — top off with correct compressor oil if low",
        "Check thermal overload — reset if tripped, identify why it tripped",
        "Inspect air dryer — check fault LEDs, verify dew point is acceptable",
        "Drain condensate from all system drains — auto-drains can fail in food plant environments",
        "Check belt tension (belt-drive compressors) — slipping belt = low output pressure",
        "Check intake filter — clogged filter causes high head temp and low output",
        "Verify compressor unloader valve is functioning — should release on shutdown",
        "Check for air leaks throughout distribution system — soaping connections",
      ],
      followUp: ["What is the system pressure reading?", "Is the compressor motor starting?", "Is the air dryer showing any fault?", "Is there water in the air lines?"],
    };
  }

  if (c === "boiler" || s.includes("boiler") || s.includes("steam") || s.includes("burner")) {
    return {
      loto: true,
      safety: ["BOILER — high pressure steam system. Lockout/tagout required before any work", "Steam burns are severe — no exposed skin near live steam components", "Allow to fully depressurize and cool before any disassembly", "Food plant: steam used for cooking and sanitation — confirm purity requirements (culinary steam)"],
      causes: [
        { rank: 1, title: "Low water level — boiler shut down on low-water cutoff", detail: "Most common cause. Automatic low-water cutoff (LWCO) shuts boiler to prevent damage. Check water level." },
        { rank: 2, title: "Burner lockout — flame failure", detail: "Ignition failed or flame sensor fouled. Boiler control board locks out on multiple ignition failures." },
        { rank: 3, title: "High pressure limit tripped", detail: "Operating pressure exceeded limit setpoint. Pressure relief valve may have opened." },
      ],
      quickChecks: {
        visual: ["Check water level gauge glass — is water visible?", "Check boiler control panel for fault/lockout code", "Look at pressure gauge — at, above, or below operating pressure?", "Check pressure relief valve — is it open or leaking?", "Look for burner fault light or ignition lockout indicator"],
        audible: ["Listen for burner attempting to fire — click of ignition?", "Listen for unusual steam noise"],
        sensory: [],
      },
      steps: [
        "Read boiler control panel — note any fault codes or lockout condition",
        "Check water level gauge glass — if low, do NOT restart until water level is restored",
        "Restore water level via makeup water system — allow to normalize",
        "Reset LWCO control — follow manufacturer procedure",
        "If burner lockout: press reset, observe ignition sequence (UV scanner or flame rod)",
        "If burner fails to light: check gas/oil supply pressure and valve status",
        "Check flame sensor (UV scanner or flame rod) — clean with clean cloth if fouled",
        "Check operating and high-limit pressure switches — verify setpoints",
        "Inspect pressure relief valve — if lifting, pressure control is out of spec. Notify engineer.",
        "Food plant: confirm steam quality/purity after any boiler maintenance — culinary steam requirements",
      ],
      followUp: ["What does the boiler control panel display?", "Is water visible in the gauge glass?", "What is the current steam pressure?", "Is the burner attempting to ignite?"],
    };
  }

  if (c === "slicer" || s.includes("slicer") || s.includes("grinder") || s.includes("blade") || s.includes("cutting")) {
    return {
      loto: true,
      safety: ["LOTO MANDATORY — NEVER work near slicer/grinder blades without full energy isolation", "Blades remain sharp even at rest — use blade guards and cut-resistant gloves when handling", "USDA/FDA: verify sanitation and inspection sign-off before returning to production", "Two-person verification required for LOTO on cutting equipment per plant safety protocols"],
      causes: [
        { rank: 1, title: "Product jam / bone fragment — blade stopped", detail: "Most common: bone or hard product jammed against blade. Apply LOTO before clearing." },
        { rank: 2, title: "Blade dull or damaged — poor cut quality", detail: "Blade needs sharpening or replacement. Dull blade causes motor overload and poor product quality." },
        { rank: 3, title: "Drive belt slipping or broken", detail: "Drive belt from motor to blade spindle worn/broken. Listen for motor running but blade not turning." },
      ],
      quickChecks: {
        visual: ["LOTO FIRST — then visually inspect blade for jam or damage", "Look for bone fragment, frozen product, or hard debris at blade", "Check drive belt condition — cracked, frayed, or missing?", "Check blade guard interlocks — are all guards in place?"],
        audible: ["Listen for motor running without blade turning — indicates drive belt failure", "Listen for grinding sound — foreign object in product"],
        sensory: [],
      },
      steps: [
        "Apply full LOTO before approaching blade area — mandatory",
        "Verify zero energy: test start button — nothing should happen",
        "Carefully inspect blade area with appropriate cut-resistant gloves — look for jam",
        "Clear jam if present — use tool, never hands near blade edge",
        "Inspect blade for damage — chips, cracks, or deformation require blade replacement",
        "Check drive belt — replace if cracked, glazed, or broken",
        "Check motor overload — reset if tripped",
        "Reinstall all guards — verify interlock switches are functioning before releasing LOTO",
        "Notify USDA inspector if required per plant protocol before restart",
        "Log maintenance activity in CMMS system per HACCP record requirements",
      ],
      followUp: ["Was LOTO applied before inspection?", "Was a bone or hard object found in the blade?", "Is the drive belt intact?", "Has USDA inspector been notified?"],
    };
  }

  if (c === "packaging" || s.includes("packag") || s.includes("seal") || s.includes("film") || s.includes("wrapper")) {
    return {
      loto: false,
      safety: ["Sealing jaws operate at high temperature — burn risk", "Do NOT reach into sealing area while machine is powered", "Vacuum packaging: verify chamber pressure is safe before opening"],
      causes: [
        { rank: 1, title: "Seal bar temperature out of spec", detail: "Low temp = poor seal. High temp = burn-through. Check temperature controller and thermocouple." },
        { rank: 2, title: "Film tracking off — misaligned roll", detail: "Film roll shifted during load or tension incorrect. Machine running off-center." },
        { rank: 3, title: "Photocell / registration sensor fouled", detail: "Print registration eye dirty from product residue. Film feeding wrong length." },
      ],
      quickChecks: {
        visual: ["Check seal bar temperature display — is it at setpoint?", "Check film roll alignment and tension", "Look at registration photocell — is it clean?", "Check for wrinkles in film path", "Inspect seal jaw surfaces — product buildup or damage?"],
        audible: ["Listen for consistent machine rhythm vs. irregular stops"],
        sensory: ["Feel seal on completed package — should be tight and consistent, no weak spots"],
      },
      steps: [
        "Check temperature controller setpoint and actual temp — allow to stabilize",
        "Inspect seal bar/jaw surface — clean product buildup with soft cloth (cool down first)",
        "Check film roll — re-center and verify tension is consistent",
        "Clean registration photocell lens — product mist coats optical sensors",
        "Check film splice — bad splice causes downstream seal failure",
        "Verify date coder/ink roller if applicable — failing ink = food safety traceability issue",
        "Check vacuum pump (if vacuum packaging) — gauge should reach spec depth",
        "Inspect die cut / perforation blades if applicable",
      ],
      followUp: ["What is the sealer temperature vs. setpoint?", "Is the film tracking properly?", "What type of defect — weak seal, burn-through, or misalignment?"],
    };
  }

  return {
    loto: false,
    safety: [
      "Identify all energy sources before troubleshooting: electrical, pneumatic, hydraulic, steam, refrigerant",
      "Apply LOTO if work requires reaching into equipment or bypassing guards",
      "Verify zero energy state before physical inspection of components",
      "Food plant: verify area is in safe-to-work status per SSOP before beginning work",
    ],
    causes: [
      { rank: 1, title: "Electrical power issue (disconnect, overload, fuse)", detail: "Verify power is present at all levels: disconnect → fuse → overload → device." },
      { rank: 2, title: "Sensor misaligned or safety interlock open", detail: "Post-sanitation sensor shifts or safety door not fully made up blocks machine start." },
      { rank: 3, title: "Mechanical jam or binding", detail: "Product jam, seized bearing, or misaligned component preventing motion." },
    ],
    quickChecks: {
      visual: ["Confirm disconnect switch is in ON position", "Check all E-stop buttons — none pushed in", "Look for product jams or obstructions", "Check indicator lights on control panel", "Inspect for water/moisture intrusion — common after food plant washdown"],
      audible: ["Listen for motor hum", "Listen for air leaks", "Listen for unusual mechanical noise"],
      sensory: ["Smell for burnt electrical components", "Feel for excessive heat on motors or panels (back of hand)"],
    },
    steps: [
      "Verify main disconnect is ON — check all branch disconnects",
      "Reset any tripped overload relays in MCC",
      "Pull and reset all E-stop buttons",
      "Check PLC fault status — clear any active faults",
      "Inspect sensors — clean and realign as needed (product buildup common in food plants)",
      "Check all safety interlocks — verify each is made up",
      "Look for mechanical obstructions — clear any jams",
      "Attempt restart and monitor for faults",
    ],
    followUp: [
      "What equipment type is affected?",
      "Is there a fault code or error message displayed?",
      "What is the voltage reading at the disconnect?",
      "Was sanitation/washdown recently performed?",
    ],
  };
}

const FREE_LIMIT = 3;

// LOTO steps for interactive checklist
const LOTO_STEPS = [
  "Notify all affected employees — equipment going down for maintenance",
  "Identify ALL energy sources (electrical, pneumatic, hydraulic, steam, gravity)",
  "Shut down the equipment using normal stopping procedure",
  "Isolate energy: open disconnect switch to OFF position",
  "Apply your personal lock to the disconnect — do NOT use a shared lock",
  "Release / restrain stored energy (bleed air, block gravity loads, cool steam)",
  "Verify zero energy: attempt to start the equipment — nothing should move",
  "Proceed with maintenance",
  "When complete: verify all tools/personnel are clear of equipment",
  "Remove lock and notify personnel — equipment being returned to service",
];

function LOTOChecklist() {
  const [checked, setChecked] = useState<boolean[]>(new Array(LOTO_STEPS.length).fill(false));
  const allDone = checked.every(Boolean);

  function toggle(i: number) {
    setChecked(prev => prev.map((v, idx) => idx === i ? !v : v));
  }

  return (
    <section style={{ marginBottom: 28 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
        <div style={{ background: "#ff3333", padding: "4px 12px" }}>
          <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.9rem", letterSpacing: "0.15em", color: "#fff" }}>⚠ LOCKOUT / TAGOUT REQUIRED</span>
        </div>
        <div style={{ flex: 1, height: "1px", background: "#ff3333", opacity: 0.5 }}></div>
      </div>
      <div style={{ background: "#1e1010", border: "2px solid #ff3333", padding: "16px 20px", marginBottom: 8 }}>
        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.95rem", color: "#ff8888", marginBottom: 14 }}>
          This fault requires LOTO before proceeding. Complete each step:
        </div>
        {LOTO_STEPS.map((step, i) => (
          <div
            key={i}
            onClick={() => toggle(i)}
            style={{
              display: "flex", gap: 12, alignItems: "flex-start", padding: "9px 0",
              borderBottom: i < LOTO_STEPS.length - 1 ? "1px solid #2a1a1a" : "none",
              cursor: "pointer",
              opacity: checked[i] ? 0.55 : 1,
            }}
          >
            <div style={{
              width: 20, height: 20, border: `2px solid ${checked[i] ? "#00cc44" : "#ff3333"}`,
              background: checked[i] ? "#00cc44" : "transparent",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0, marginTop: 1, transition: "all 0.15s",
            }}>
              {checked[i] && <span style={{ color: "#1a1a1a", fontSize: "0.75rem", fontWeight: "bold" }}>✓</span>}
            </div>
            <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "1rem", color: checked[i] ? "#555" : "#ffaaaa", lineHeight: 1.4, textDecoration: checked[i] ? "line-through" : "none" }}>
              <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", color: checked[i] ? "#444" : "#ff6666", marginRight: 6 }}>{String(i + 1).padStart(2, "0")}</span>
              {step}
            </span>
          </div>
        ))}
        {allDone && (
          <div style={{ marginTop: 14, padding: "10px 14px", background: "#0a2a0a", border: "1px solid #00cc44", display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#00cc44" }}></div>
            <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.9rem", letterSpacing: "0.1em", color: "#00cc44" }}>LOTO COMPLETE — SAFE TO PROCEED WITH MAINTENANCE</span>
          </div>
        )}
      </div>
    </section>
  );
}

export default function DiagnosticEngine() {
  const [category, setCategory] = useState("");
  const [symptom, setSymptom] = useState("");
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [limitHit, setLimitHit] = useState(false);
  const [isRefining, setIsRefining] = useState(false);

  // Manual / PDF state
  const [userRole, setUserRole] = useState<string>("member");
  const [manuals, setManuals] = useState<Manual[]>([]);
  const [selectedManualId, setSelectedManualId] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [showManualPanel, setShowManualPanel] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: session } = authClient.useSession();
  const { data: customer, attach } = useCustomer();

  const activePlanId = customer?.subscriptions?.[0]?.planId ?? null;
  const diagBalance = customer?.balances?.["diagnostics"];

  function getFreeRunsUsed(): number {
    try { return parseInt(localStorage.getItem("maint_free_runs") || "0"); } catch { return 0; }
  }
  function incrementFreeRuns() {
    try { localStorage.setItem("maint_free_runs", String(getFreeRunsUsed() + 1)); } catch {}
  }

  useEffect(() => {
    if (session?.user?.id) {
      fetchUserRole().then(setUserRole);
      fetchManuals().then(setManuals);
    }
  }, [session?.user?.id]);

  const isLeadOrAdmin = userRole === "lead" || userRole === "admin";
  const isSubscribed = !!activePlanId;
  const freeRunsUsed = getFreeRunsUsed();
  const freeRunsLeft = Math.max(0, FREE_LIMIT - freeRunsUsed);

  async function handleUploadManual(file: File) {
    setUploading(true);
    setUploadError("");
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/manuals/upload", { method: "POST", body: fd, credentials: "include" });
      const data = await res.json() as { id?: string; filename?: string; error?: string };
      if (!res.ok) { setUploadError(data.error ?? "Upload failed."); return; }
      const updated = await fetchManuals();
      setManuals(updated);
      if (data.id) setSelectedManualId(data.id);
    } catch { setUploadError("Upload failed. Please try again."); }
    finally { setUploading(false); }
  }

  async function handleDeleteManual(id: string) {
    await fetch(`/api/manuals/${id}`, { method: "DELETE", credentials: "include" });
    setManuals(m => m.filter(x => x.id !== id));
    if (selectedManualId === id) setSelectedManualId("");
  }

  async function runDiagnosis() {
    if (!symptom.trim()) return;
    setLimitHit(false);

    if (isSubscribed) {
      try {
        const res = await fetch("/api/check-diagnostic", { method: "POST", credentials: "include" });
        const data = await res.json() as { allowed: boolean };
        if (!data.allowed) { setLimitHit(true); return; }
      } catch {}
    } else if (!session && freeRunsUsed >= FREE_LIMIT) {
      setLimitHit(true);
      return;
    }

    setLoading(true);
    setResult(null);

    // ALL signed-in users get AI diagnosis
    if (session?.user?.id) {
      try {
        const res = await fetch("/api/manuals/diagnose", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            symptom,
            category,
            manualId: selectedManualId || undefined,
          }),
        });
        const data = await res.json() as DiagnosticResult & { error?: string };
        if (!res.ok || data.error) {
          const r = getDiagnosis(symptom, category);
          setResult(r);
        } else {
          setResult(data);
        }
        if (!isSubscribed) incrementFreeRuns();
      } catch {
        const r = getDiagnosis(symptom, category);
        setResult(r);
      }
      setLoading(false);
      setSubmitted(true);
      return;
    }

    // Unauthenticated: local fallback (free trial)
    setTimeout(() => {
      const r = getDiagnosis(symptom, category);
      setResult(r);
      setLoading(false);
      setSubmitted(true);
      incrementFreeRuns();
    }, 900);
  }

  function reset() {
    setResult(null);
    setSubmitted(false);
    setSymptom("");
    setCategory("");
    setLimitHit(false);
    setIsRefining(false);
  }

  function refine() {
    setResult(null);
    setSubmitted(false);
    setLimitHit(false);
    setIsRefining(true);
  }

  function printDiagnosis() {
    window.print();
  }

  const LimitBanner = () => (
    <div style={{ marginBottom: 20, padding: "16px 20px", background: "#1e1010", border: "1px solid #ff3333", borderLeft: "4px solid #ff3333" }}>
      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1rem", letterSpacing: "0.1em", color: "#ff3333", marginBottom: 6 }}>
        ⚠ {isSubscribed ? "MONTHLY DIAGNOSTIC LIMIT REACHED" : `FREE TRIAL LIMIT REACHED (${FREE_LIMIT}/${FREE_LIMIT})`}
      </div>
      <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.95rem", color: "#888", marginBottom: 14 }}>
        {isSubscribed ? "Upgrade your plan to run more diagnostics this month." : "Subscribe to run unlimited diagnostics."}
      </div>
      {isSubscribed ? (
        <Link href="/pricing">
          <button style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.9rem", letterSpacing: "0.1em", padding: "8px 24px", background: "#f5f500", color: "#1a1a1a", border: "none", cursor: "pointer" }}>
            ▶ UPGRADE PLAN
          </button>
        </Link>
      ) : (
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            onClick={() => attach({ planId: "solo", successUrl: `${window.location.origin}/diagnose` })}
            style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.9rem", letterSpacing: "0.1em", padding: "8px 24px", background: "#f5f500", color: "#1a1a1a", border: "none", cursor: "pointer" }}
          >
            ▶ SUBSCRIBE — FROM $9/MO
          </button>
          <Link href="/pricing">
            <button style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.9rem", letterSpacing: "0.1em", padding: "8px 20px", background: "transparent", color: "#888", border: "1px solid #444", cursor: "pointer" }}>
              VIEW PLANS
            </button>
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Print styles */}
      <style>{`
        @media print {
          body { background: #fff !important; color: #000 !important; }
          .no-print { display: none !important; }
          .print-section { background: #fff !important; color: #000 !important; border-color: #ccc !important; }
          nav, footer, button { display: none !important; }
        }
      `}</style>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px" }}>

        {/* Header */}
        <div style={{ marginBottom: 32 }} className="animate-fade-in no-print">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555", letterSpacing: "0.15em", marginBottom: 8 }}>
                // DIAGNOSTIC ENGINE v2.2 — FOOD PROCESSING READY
              </div>
              <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(2rem, 5vw, 3.2rem)", letterSpacing: "0.05em", lineHeight: 1, color: "#fff" }}>
                DESCRIBE THE <span style={{ color: "#f5f500" }}>FAULT</span>
              </h1>
              <div style={{ height: 2, width: 80, background: "#f5f500", marginTop: 12 }}></div>
            </div>

            <div style={{ background: "#222", border: "1px solid #333", padding: "10px 16px", textAlign: "right", minWidth: 160 }}>
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#555", letterSpacing: "0.1em", marginBottom: 4 }}>
                {isSubscribed ? "DIAGNOSTICS REMAINING" : "FREE TRIAL"}
              </div>
              {isSubscribed && diagBalance ? (
                diagBalance.unlimited ? (
                  <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.2rem", color: "#00cc44" }}>UNLIMITED</div>
                ) : (
                  <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.4rem", color: (diagBalance.remaining ?? 0) < 5 ? "#ff3333" : "#f5f500", lineHeight: 1 }}>
                    {diagBalance.remaining ?? 0}
                    <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555" }}>/{diagBalance.granted}</span>
                  </div>
                )
              ) : (
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.4rem", color: freeRunsLeft === 0 ? "#ff3333" : "#f5f500", lineHeight: 1 }}>
                  {session ? <span style={{ fontSize: "0.9rem", color: "#00cc44" }}>AI-POWERED</span> : <>{freeRunsLeft}<span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555" }}>/{FREE_LIMIT} runs left</span></>}
                </div>
              )}
              {!isSubscribed && !session && (
                <Link href="/pricing">
                  <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#f5f500", cursor: "pointer" }}>SUBSCRIBE →</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {limitHit && <LimitBanner />}

        {/* Input */}
        {!submitted && !limitHit && (
          <div className="animate-fade-in-delay-1 no-print">
            {isRefining && (
              <div style={{ marginBottom: 20, padding: "10px 16px", background: "#1a1a2e", border: "1px solid #3399ff", borderLeft: "4px solid #3399ff", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.85rem", letterSpacing: "0.1em", color: "#3399ff" }}>↩ REFINING DIAGNOSIS</span>
                  <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#555", display: "block", marginTop: 2 }}>Add more detail to your symptom description below and re-run</span>
                </div>
                <button onClick={reset} style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#555", background: "transparent", border: "1px solid #333", padding: "4px 10px", cursor: "pointer" }}>
                  CLEAR ALL
                </button>
              </div>
            )}

            <div style={{ marginBottom: 20 }}>
              <label style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.85rem", letterSpacing: "0.12em", color: "#888", display: "block", marginBottom: 10 }}>
                EQUIPMENT TYPE (OPTIONAL)
              </label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {CATEGORIES.map((cat) => (
                  <button key={cat.id} onClick={() => setCategory(cat.id === category ? "" : cat.id)} style={{
                    fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.85rem", letterSpacing: "0.08em", padding: "6px 14px",
                    background: category === cat.id ? "#f5f500" : "transparent",
                    color: category === cat.id ? "#1a1a1a" : "#888",
                    border: `1px solid ${category === cat.id ? "#f5f500" : "#444"}`,
                    cursor: "pointer", transition: "all 0.15s",
                  }}>
                    {cat.icon} {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.85rem", letterSpacing: "0.12em", color: "#888", display: "block", marginBottom: 8 }}>
                DESCRIBE THE SYMPTOM / FAULT
              </label>
              <textarea
                value={symptom}
                onChange={(e) => setSymptom(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && e.ctrlKey) runDiagnosis(); }}
                placeholder={isRefining ? "Add more detail — e.g. 'checked E-stops, all clear; overload not tripped; motor hums but won't turn'" : "e.g. Conveyor not moving after sanitation, no fault code on HMI — line 4 processing conveyor..."}
                rows={4}
                style={{
                  width: "100%", background: "#222", border: "1px solid #444",
                  color: "#fff", fontFamily: "'Share Tech Mono', monospace",
                  fontSize: "0.9rem", padding: "14px 16px", outline: "none",
                  resize: "vertical", lineHeight: 1.6, boxSizing: "border-box",
                }}
              />
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#555", marginTop: 4 }}>CTRL+ENTER to submit</div>
            </div>

            {/* Manual / PDF panel — lead/admin only */}
            {isLeadOrAdmin && (
              <div style={{ marginBottom: 20 }}>
                <button
                  onClick={() => setShowManualPanel(v => !v)}
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.8rem", letterSpacing: "0.1em",
                    padding: "6px 14px", background: "transparent",
                    color: selectedManualId ? "#00cc44" : "#555",
                    border: `1px solid ${selectedManualId ? "#00cc44" : "#444"}`,
                    cursor: "pointer", marginBottom: showManualPanel ? 12 : 0,
                  }}
                >
                  {selectedManualId
                    ? `⊕ MANUAL: ${manuals.find(m => m.id === selectedManualId)?.filename ?? "selected"}`
                    : "⊕ ATTACH EQUIPMENT MANUAL (ADDS CONTEXT)"}
                </button>

                {showManualPanel && (
                  <div style={{ background: "#1a1a1a", border: "1px solid #333", borderLeft: "3px solid #00cc44", padding: "16px 18px" }}>
                    <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#555", marginBottom: 12, letterSpacing: "0.1em" }}>
                      ATTACH A PDF MANUAL → AI USES IT FOR EQUIPMENT-SPECIFIC DIAGNOSIS
                    </div>
                    <input
                      type="file"
                      accept=".pdf"
                      ref={fileInputRef}
                      style={{ display: "none" }}
                      onChange={e => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadManual(f);
                        e.target.value = "";
                      }}
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      style={{
                        fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.8rem", letterSpacing: "0.1em",
                        padding: "7px 16px", background: uploading ? "#333" : "#00cc4422",
                        color: uploading ? "#555" : "#00cc44", border: "1px solid #00cc44",
                        cursor: uploading ? "not-allowed" : "pointer", marginBottom: 10,
                      }}
                    >
                      {uploading ? "UPLOADING..." : "↑ UPLOAD PDF"}
                    </button>
                    {uploadError && (
                      <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#ff3333", marginBottom: 10 }}>
                        ⚠ {uploadError}
                      </div>
                    )}
                    {manuals.length > 0 && (
                      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.75rem", letterSpacing: "0.12em", color: "#555", marginBottom: 4 }}>YOUR MANUALS</div>
                        <div
                          onClick={() => setSelectedManualId("")}
                          style={{
                            display: "flex", justifyContent: "space-between", alignItems: "center",
                            padding: "8px 12px", cursor: "pointer",
                            background: selectedManualId === "" ? "#1a2a1a" : "#222",
                            border: `1px solid ${selectedManualId === "" ? "#00cc44" : "#333"}`,
                          }}
                        >
                          <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: selectedManualId === "" ? "#00cc44" : "#555" }}>
                            ◇ NO MANUAL (AI diagnosis without equipment manual)
                          </span>
                        </div>
                        {manuals.map(m => (
                          <div
                            key={m.id}
                            style={{
                              display: "flex", justifyContent: "space-between", alignItems: "center",
                              padding: "8px 12px", cursor: "pointer",
                              background: selectedManualId === m.id ? "#1a2a1a" : "#222",
                              border: `1px solid ${selectedManualId === m.id ? "#00cc44" : "#333"}`,
                            }}
                            onClick={() => setSelectedManualId(m.id)}
                          >
                            <div>
                              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", color: selectedManualId === m.id ? "#00cc44" : "#ccc" }}>
                                {selectedManualId === m.id ? "◆ " : "◇ "}{m.filename}
                              </div>
                              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#444", marginTop: 2 }}>
                                {m.charCount.toLocaleString()} chars extracted
                              </div>
                            </div>
                            <button
                              onClick={e => { e.stopPropagation(); handleDeleteManual(m.id); }}
                              style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.65rem", color: "#555", background: "transparent", border: "1px solid #333", padding: "3px 8px", cursor: "pointer" }}
                            >
                              DEL
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <button onClick={runDiagnosis} disabled={!symptom.trim()} style={{
              fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.1rem", letterSpacing: "0.12em", padding: "12px 36px",
              background: symptom.trim() ? "#f5f500" : "#333", color: symptom.trim() ? "#1a1a1a" : "#555",
              border: "none", cursor: symptom.trim() ? "pointer" : "not-allowed",
            }}>
              {isRefining ? "↻ RE-RUN WITH MORE DETAIL" : session ? "▶ RUN AI DIAGNOSIS" : "▶ RUN DIAGNOSIS"}
            </button>

            {!session && (
              <div style={{ marginTop: 16, padding: "10px 14px", background: "#222", border: "1px solid #333", display: "inline-flex", gap: 12, alignItems: "center" }}>
                <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555" }}>
                  Sign in for AI-powered diagnosis
                </span>
                <Link href="/sign-up">
                  <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#f5f500", cursor: "pointer" }}>
                    CREATE ACCOUNT →
                  </span>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{ padding: "40px 0", textAlign: "center" }}>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", color: "#f5f500", fontSize: "0.9rem", letterSpacing: "0.1em" }}>
              ANALYZING FAULT<span className="cursor-blink">_</span>
            </div>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", color: "#555", fontSize: "0.7rem", marginTop: 8 }}>
              {session ? "AI ANALYZING — FOOD PROCESSING CONTEXT APPLIED..." : "CROSS-REFERENCING FAILURE DATABASE..."}
            </div>
          </div>
        )}

        {/* Result */}
        {result && !loading && (
          <div>
            <div style={{ marginBottom: 24, padding: "12px 16px", background: "#222", borderLeft: "3px solid #444", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }} className="no-print">
              <div>
                <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.7rem", color: "#555" }}>FAULT INPUT: </span>
                <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem", color: "#aaa" }}>{symptom}</span>
                {result.aiPowered && (
                  <div style={{ marginTop: 6, display: "inline-flex", alignItems: "center", gap: 6, padding: "2px 8px", background: "#00cc4422", border: "1px solid #00cc44" }}>
                    <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#00cc44" }}></div>
                    <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.6rem", color: "#00cc44", letterSpacing: "0.1em" }}>
                      AI-POWERED{result.manualUsed ? " · MANUAL CONTEXT" : " · FOOD PLANT CONTEXT"}
                    </span>
                  </div>
                )}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <button
                  onClick={printDiagnosis}
                  style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.75rem", letterSpacing: "0.1em", padding: "5px 14px", background: "transparent", color: "#888", border: "1px solid #444", cursor: "pointer" }}
                >
                  ⎙ PRINT / PDF
                </button>
                <button onClick={reset} className="btn-outline" style={{ fontSize: "0.75rem", padding: "4px 12px" }}>NEW FAULT</button>
              </div>
            </div>

            {/* Print header — only visible in print */}
            <div style={{ display: "none" }} className="print-header">
              <div style={{ borderBottom: "2px solid #000", paddingBottom: 12, marginBottom: 16 }}>
                <div style={{ fontSize: "1.4rem", fontWeight: "bold" }}>MAINTAI — DIAGNOSTIC REPORT</div>
                <div style={{ fontSize: "0.85rem", color: "#555" }}>Generated: {new Date().toLocaleString()}</div>
                <div style={{ fontSize: "0.9rem", marginTop: 4 }}><strong>Fault:</strong> {symptom} {category ? `| Category: ${category}` : ""}</div>
              </div>
            </div>

            {/* LOTO checklist if required */}
            {result.loto && <LOTOChecklist />}

            {/* SAFETY */}
            <section style={{ marginBottom: 28 }} className="animate-fade-in print-section">
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <div style={{ background: "#ff3333", padding: "4px 12px" }}>
                  <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.9rem", letterSpacing: "0.15em", color: "#fff" }}>⚠ SAFETY FIRST</span>
                </div>
                <div style={{ flex: 1, height: "1px", background: "#ff3333", opacity: 0.3 }}></div>
              </div>
              <div style={{ background: "#1e1010", border: "1px solid #ff3333", borderLeft: "4px solid #ff3333", padding: "16px 20px" }}>
                {result.safety.map((item, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, marginBottom: i < result.safety.length - 1 ? 10 : 0 }}>
                    <span style={{ fontFamily: "'Share Tech Mono', monospace", color: "#ff3333", fontSize: "0.85rem", flexShrink: 0 }}>▸</span>
                    <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "1rem", color: "#ffaaaa", lineHeight: 1.4 }}>{item}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* CAUSES */}
            <section style={{ marginBottom: 28 }} className="animate-fade-in-delay-1 print-section">
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <div style={{ background: "#f5f500", padding: "4px 12px" }}>
                  <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.9rem", letterSpacing: "0.15em", color: "#1a1a1a" }}>TOP 3 PROBABLE CAUSES</span>
                </div>
                <div style={{ flex: 1, height: "1px", background: "#f5f500", opacity: 0.3 }}></div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {result.causes.map((cause) => (
                  <div key={cause.rank} style={{ background: "#222", border: "1px solid #333", borderLeft: `4px solid ${cause.rank === 1 ? "#f5f500" : cause.rank === 2 ? "#ff8800" : "#555"}`, padding: "14px 18px" }}>
                    <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.6rem", color: cause.rank === 1 ? "#f5f500" : cause.rank === 2 ? "#ff8800" : "#555", lineHeight: 1, flexShrink: 0, width: 24 }}>{cause.rank}</div>
                      <div>
                        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.05rem", letterSpacing: "0.06em", color: "#fff", marginBottom: 4 }}>{cause.title}</div>
                        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.95rem", color: "#888", lineHeight: 1.4 }}>{cause.detail}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 60-SEC */}
            <section style={{ marginBottom: 28 }} className="animate-fade-in-delay-2 print-section">
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <div style={{ background: "#ff8800", padding: "4px 12px" }}>
                  <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.9rem", letterSpacing: "0.15em", color: "#fff" }}>60-SECOND CHECK — NO TOOLS</span>
                </div>
                <div style={{ flex: 1, height: "1px", background: "#ff8800", opacity: 0.3 }}></div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                {[
                  { label: "VISUAL", items: result.quickChecks.visual, color: "#00cc44" },
                  { label: "AUDIBLE", items: result.quickChecks.audible, color: "#3399ff" },
                  { label: "SENSORY", items: result.quickChecks.sensory, color: "#ff8800" },
                ].filter(g => g.items.length > 0).map((group) => (
                  <div key={group.label} style={{ background: "#222", border: "1px solid #333", padding: "14px 16px" }}>
                    <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.8rem", letterSpacing: "0.15em", color: group.color, marginBottom: 10, borderBottom: `1px solid ${group.color}22`, paddingBottom: 8 }}>{group.label}</div>
                    {group.items.map((item, i) => (
                      <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                        <span style={{ color: group.color, fontSize: "0.75rem", flexShrink: 0, marginTop: 2 }}>◆</span>
                        <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.9rem", color: "#ccc", lineHeight: 1.4 }}>{item}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </section>

            {/* STEPS */}
            <section style={{ marginBottom: 28 }} className="animate-fade-in-delay-3 print-section">
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <div style={{ background: "#3399ff", padding: "4px 12px" }}>
                  <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.9rem", letterSpacing: "0.15em", color: "#fff" }}>STEP-BY-STEP RESOLUTION</span>
                </div>
                <div style={{ flex: 1, height: "1px", background: "#3399ff", opacity: 0.3 }}></div>
              </div>
              <div style={{ background: "#222", border: "1px solid #333" }}>
                {result.steps.map((step, i) => (
                  <div key={i} style={{ display: "flex", gap: 16, padding: "12px 18px", borderBottom: i < result.steps.length - 1 ? "1px solid #2a2a2a" : "none", alignItems: "flex-start" }}>
                    <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.75rem", color: "#3399ff", flexShrink: 0, minWidth: 32, paddingTop: 2 }}>{String(i + 1).padStart(2, "0")}</span>
                    <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "1rem", color: "#ddd", lineHeight: 1.4 }}>{step}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Upgrade nudge */}
            {!isSubscribed && (
              <div style={{ marginBottom: 28, padding: "16px 20px", background: "#1a1a1a", border: "1px solid #333", borderLeft: "4px solid #f5f500", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }} className="no-print">
                <div>
                  <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.95rem", letterSpacing: "0.1em", color: "#f5f500", marginBottom: 2 }}>
                    {!session ? (freeRunsLeft <= 0 ? "TRIAL COMPLETE" : `${freeRunsLeft} FREE RUN${freeRunsLeft !== 1 ? "S" : ""} REMAINING`) : "UNLOCK UNLIMITED AI DIAGNOSTICS"}
                  </div>
                  <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.9rem", color: "#666" }}>
                    Subscribe for unlimited diagnostics — from $9/mo
                  </div>
                </div>
                <Link href="/pricing">
                  <button style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.9rem", letterSpacing: "0.1em", padding: "8px 22px", background: "#f5f500", color: "#1a1a1a", border: "none", cursor: "pointer" }}>
                    ▶ SEE PLANS
                  </button>
                </Link>
              </div>
            )}

            {/* Follow-up / Refine */}
            <section className="animate-fade-in-delay-4 no-print" style={{ background: "#1a1a2e", border: "1px solid #333", borderLeft: "4px solid #555", padding: "18px 20px" }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1rem", letterSpacing: "0.12em", color: "#888", marginBottom: 12 }}>DID THIS FIX THE ISSUE?</div>
              <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "0.95rem", color: "#666", marginBottom: 12 }}>If not, provide the following to refine the diagnosis:</div>
              {result.followUp.map((q, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8 }}>
                  <span style={{ fontFamily: "'Share Tech Mono', monospace", color: "#f5f500", fontSize: "0.8rem", flexShrink: 0 }}>?</span>
                  <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: "0.8rem", color: "#888" }}>{q}</span>
                </div>
              ))}
              <button onClick={refine} style={{ marginTop: 16, fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.9rem", letterSpacing: "0.1em", padding: "8px 24px", background: "transparent", color: "#f5f500", border: "1px solid #f5f500", cursor: "pointer" }}>
                ↩ REFINE DIAGNOSIS
              </button>
            </section>
          </div>
        )}
      </div>
    </>
  );
}
