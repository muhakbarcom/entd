const statuses = ["Completed", "Ongoing", "Cancelled"];
const orderColumns = [
  "Invoice",
  "Customer",
  "Photographer",
  "Service",
  "Total",
  "Status",
];
const orderRows = [
  "Sofia Chen",
  "James Wilson",
  "Mia Patel",
  "Lucas Reed",
  "Grace Lee",
  "Noah Martin",
  "Sam Rivera",
  "Ava Brown",
].map((name, i) => [
  "INV-" + (1284 - i),
  name,
  ["Alex Stone", "Olivia Park", "Ethan Brooks"][i % 3],
  ["Portrait", "Wedding", "Family", "Event"][i % 4],
  "$" + [128, 940, 260, 375, 140, 960, 184, 218][i] + ".00",
  statuses[[0, 1, 0, 2, 1, 0, 1, 0][i]],
]);
