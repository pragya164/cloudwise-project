import { PageHeader } from "@/components/ui/PageHeader";
import { WorkloadInputForm } from "@/components/workload/WorkloadInputForm";

export default function WorkloadInputPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        badge="Workload Analysis"
        title="Workload Input"
        description="Enter your application details, deployment constraints, and 24-hour traffic profile (requests per second). Validated inputs are saved in a structured format for upcoming cost calculation and elasticity simulation stages."
      />

      <WorkloadInputForm />
    </div>
  );
}
