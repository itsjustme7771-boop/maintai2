import { feature, plan, item } from "atmn";

// ─── Features ───────────────────────────────────────────────────────────────

export const diagnostics = feature({
  id: "diagnostics",
  name: "Diagnostics",
  type: "metered",
  consumable: true,
});

// ─── Plans ───────────────────────────────────────────────────────────────────

export const solo = plan({
  id: "solo",
  name: "Solo",
  price: { amount: 19, interval: "month" },
  items: [
    item({
      featureId: diagnostics.id,
      included: 50,
      reset: { interval: "month" },
    }),
  ],
});

export const team = plan({
  id: "team",
  name: "Team",
  price: { amount: 49, interval: "month" },
  items: [
    item({
      featureId: diagnostics.id,
      included: 300,
      reset: { interval: "month" },
    }),
  ],
});

export const plant = plan({
  id: "plant",
  name: "Plant",
  price: { amount: 149, interval: "month" },
  items: [
    item({
      featureId: diagnostics.id,
      unlimited: true,
      reset: { interval: "month" },
    }),
  ],
});

// ─── Add-on: extra diagnostic credits ────────────────────────────────────────

export const diagnosticsTopup = plan({
  id: "diagnostics-topup",
  name: "Diagnostics Top-up",
  price: { amount: 9, interval: "month" },
  items: [
    item({
      featureId: diagnostics.id,
      included: 50,
      reset: { interval: "month" },
    }),
  ],
});

export default {
  features: [diagnostics],
  plans: [solo, team, plant, diagnosticsTopup],
};
