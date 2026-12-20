export const founders = [
  { name: "Mahmoud Mohamed Hefny", username: "mahmoud.founder@missingera.com" },
  { name: "Rozan Tarek", username: "rozan.cofounder@missingera.com" },
  { name: "Ismail Sayed", username: "ismail.cofounder@missingera.com" },
] as const;
export function founderFor(username: string) {
  return founders.find((f) => f.username === username);
}
