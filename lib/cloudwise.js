export const rates = {
  small: 4, medium: 8, large: 16, paas: 6, storage: 2, transfer: 5, saasUser: 150
};
export function estimate({users, peak, storage, transfer, osControl, campusData}) {
  const model = osControl ? "IaaS" : users > 500 ? "SaaS" : "PaaS";
  const deployment = campusData ? "Private / Hybrid Cloud" : "Public Cloud";
  const capacity = peak > 280 ? 400 : peak > 140 ? 200 : 100;
  const size = capacity === 400 ? "large" : capacity === 200 ? "medium" : "small";
  const hourlyRate = rates[size];
  let instances = 1;
  const scaling = [];
  for (let h = 0; h < 24; h++) {
    const requests = Math.max(0, Number(peak) * (0.25 + 0.75 * Math.abs(Math.sin((h / 24) * Math.PI))));
    const required = Math.max(1, Math.ceil(requests / (capacity * 0.7)));
    scaling.push({hour: h, requests: Math.round(requests), instances});
    instances = required; // new capacity is applied from the next hour
  }
  const compute = model === "SaaS" ? users * rates.saasUser : model === "PaaS" ? 720 * rates.paas : 720 * hourlyRate;
  const storageCost = Number(storage) * rates.storage;
  const transferCost = Number(transfer) * rates.transfer;
  return {model, deployment, size, compute, storageCost, transferCost,
    total: compute + storageCost + transferCost, scaling};
}
