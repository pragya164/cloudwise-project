
import { PageHeader } from "@/components/ui/PageHeader";

const rateCard = [
  ["Small VM (IaaS)", "₹4/hour", "100 requests/sec"],
  ["Medium VM (IaaS)", "₹8/hour", "200 requests/sec"],
  ["Large VM (IaaS)", "₹16/hour", "400 requests/sec"],
  ["Reserved IaaS", "40% discount", "720 hours/month"],
  ["PaaS instance", "₹6/hour", "150 requests/sec"],
  ["SaaS subscription", "₹150/user/month", "Unlimited capacity"],
  ["On-premise server", "₹2,40,000", "One-time server cost"],
  ["On-premise upkeep", "₹3,000/month", "Power and maintenance"],
  ["Storage", "₹2/GB-month", "Monthly storage"],
  ["Data transfer", "₹5/GB", "Outgoing data"],
];

const assumptions = [
  "A month is considered to have 30 days or 720 hours.",
  "Target resource utilization is 70%.",
  "At least one instance is maintained during every hour.",
  "Scale-up delay is assumed to be one hour.",
  "On-premise server investment is amortized over 36 months.",
  "All prices belong to the fictional ABES Cloud rate card.",
];

export default function MethodologyPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        badge="Section 7"
        title="How We Decide"
        description="Transparent documentation of CloudWise pricing, assumptions, cost calculations and recommendation logic."
      />

      <section className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-5">
        <h2 className="text-xl font-bold text-white">
          Our Decision Approach
        </h2>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          CloudWise evaluates the submitted workload, checks which cloud
          models are eligible, estimates their monthly costs and recommends
          the lowest-cost eligible option. The recommendation is based on
          explicit rules rather than a black-box scoring system.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-700 bg-[#0c162d] p-5">
        <h2 className="mb-4 text-xl font-semibold text-white">
          1. Fictional ABES Cloud Rate Card
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400">
                <th className="p-3">Resource</th>
                <th className="p-3">Price</th>
                <th className="p-3">Capacity / Details</th>
              </tr>
            </thead>
            <tbody>
              {rateCard.map((item) => (
                <tr key={item[0]} className="border-b border-slate-800">
                  <td className="p-3 font-medium text-white">{item[0]}</td>
                  <td className="p-3 text-indigo-300">{item[1]}</td>
                  <td className="p-3 text-slate-300">{item[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-700 bg-[#0c162d] p-5">
        <h2 className="mb-4 text-xl font-semibold text-white">
          2. Cost Calculation Formulas
        </h2>

        <div className="space-y-5 text-sm">
          <div>
            <h3 className="font-semibold text-indigo-300">Compute Cost</h3>
            <p className="mt-1 text-slate-300">
              Hourly instance cost × number of running hours × instance count.
              Instance requirements are calculated from workload demand and
              target utilization.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-indigo-300">Storage Cost</h3>
            <p className="mt-1 text-slate-300">
              Storage in GB × ₹2 per GB-month.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-indigo-300">
              Data Transfer Cost
            </h3>
            <p className="mt-1 text-slate-300">
              Monthly outgoing data in GB × ₹5 per GB.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-indigo-300">
              Reserved IaaS Cost
            </h3>
            <p className="mt-1 text-slate-300">
              Reserved compute is charged for 720 hours with a 40% discount.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-indigo-300">SaaS Cost</h3>
            <p className="mt-1 text-slate-300">
              Number of users × ₹150 per user per month.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-indigo-300">
              On-Premise Cost
            </h3>
            <p className="mt-1 text-slate-300">
              Includes server investment amortized over 36 months and
              monthly power and upkeep expenses.
            </p>
          </div>

          <div className="rounded-lg border border-slate-700 p-4">
            <p className="font-semibold text-white">Total Monthly Cost</p>
            <p className="mt-2 text-indigo-300">
              Compute Cost + Storage Cost + Data Transfer Cost
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-700 bg-[#0c162d] p-5">
        <h2 className="mb-4 text-xl font-semibold text-white">
          3. Recommendation Rules
        </h2>
        <ol className="list-decimal space-y-3 pl-5 text-sm leading-6 text-slate-300">
          <li>
            CloudWise reads the submitted workload, including expected users,
            hourly traffic, storage and monthly data transfer.
          </li>
          <li>
            It checks workload constraints such as OS-level control and
            campus data-location requirements.
          </li>
          <li>
            It evaluates the cloud models that satisfy the applicable
            eligibility requirements.
          </li>
          <li>
            It calculates the estimated monthly cost for each eligible model.
          </li>
          <li>
            It recommends the eligible model with the lowest estimated
            monthly cost and displays the reasons behind the recommendation.
          </li>
        </ol>
      </section>

      <section className="rounded-2xl border border-slate-700 bg-[#0c162d] p-5">
        <h2 className="mb-4 text-xl font-semibold text-white">
          4. Simulation Assumptions
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-300">
          {assumptions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
        <h2 className="text-lg font-semibold text-amber-300">
          5. Limitations and Scope
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-300">
          <li>
            ABES Cloud is a fictional academic pricing model, not a real
            cloud provider.
          </li>
          <li>
            Cost estimates are simulations and may differ from real-world
            cloud bills.
          </li>
          <li>
            Actual provider taxes, discounts, network conditions and
            operational overheads are not represented.
          </li>
          <li>
            SLA breach hours indicate potential capacity shortfalls due to
            scale-up delay, not measured downtime.
          </li>
          <li>
            CloudWise is designed for educational workload analysis and
            decision-making.
          </li>
        </ul>
      </section>

      <p className="text-center text-xs text-slate-500">
        CloudWise · Smart Workload Advisor · Problem 2 · 25VA302
      </p>
    </div>
  );
}
