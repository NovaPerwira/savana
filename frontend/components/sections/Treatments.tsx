import { getHome } from "@/lib/api";
import { TreatmentsView } from "./TreatmentsView";

/** "Treatment by Your Needs": chips are `needs`, cards are the `services` of each need. */
export async function Treatments() {
  const { treatments } = await getHome();
  return <TreatmentsView {...treatments} />;
}
