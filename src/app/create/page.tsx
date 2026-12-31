import { isAccessGateEnabled } from "@/lib/access";
import { GiftBuilder } from "@/components/builder/GiftBuilder";

export const dynamic = "force-dynamic";

export default function CreatePage() {
  return (
    <GiftBuilder
      mode="create"
      accessGateEnabled={isAccessGateEnabled()}
    />
  );
}
