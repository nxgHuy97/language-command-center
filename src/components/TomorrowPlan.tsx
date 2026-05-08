import type { TomorrowPlan as TomorrowPlanType } from "@/types/study";

type TomorrowPlanProps = {
  plan: TomorrowPlanType;
};

export function TomorrowPlan({ plan }: TomorrowPlanProps) {
  return (
    <div className="rounded-3xl border border-cyan-300/15 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
      <div className="text-sm tracking-[0.25em] text-cyan-300">
        TOMORROW PLAN
      </div>

      <h2 className="mt-2 text-2xl font-bold">Kế hoạch ngày mai</h2>

      <p className="mt-3 rounded-2xl border border-cyan-300/10 bg-cyan-300/5 px-4 py-3 text-cyan-100">
        {plan.summary}
      </p>

      {plan.warning && (
        <p className="mt-3 rounded-2xl border border-yellow-300/10 bg-yellow-300/5 px-4 py-3 text-yellow-100">
          {plan.warning}
        </p>
      )}

      <div className="mt-6 space-y-5">
        <PlanSection title="Review" items={plan.review} />
        <PlanSection title="Repair" items={plan.repair} />
        <PlanSection title="New" items={plan.newItems} />
      </div>
    </div>
  );
}

function PlanSection({ title, items }: { title: string; items: string[] }) {
  return (
    <section>
      <h3 className="mb-3 font-semibold text-cyan-200">{title}</h3>

      <div className="space-y-2">
        {items.map((item, index) => (
          <div
            key={`${title}-${index}`}
            className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-slate-300"
          >
            {index + 1}. {item}
          </div>
        ))}
      </div>
    </section>
  );
}