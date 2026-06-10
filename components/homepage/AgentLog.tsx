import Image from "next/image";

const features = [
  {
    title: "Understand your match score",
    description:
      "See how your profile lines up with each role before you apply. Get a clear breakdown of what fits and what's missing.",
  },
  {
    title: "AI-Powered Job Matching",
    description:
      "Stop guessing which jobs are worth applying to. JobPilot scores every role against your actual skills so you focus on the ones that matter.",
  },
  {
    title: "Focus on the right roles",
    description:
      "Filter out low fit jobs and stay on the ones that actually matter. Spend less time sorting and more time applying.",
  },
];

export function AgentLog() {
  return (
    <section className="bg-surface py-24">
      <div className="mx-auto max-w-[1440px] px-6">
        <div className="grid grid-cols-2 gap-16 items-center">
          <div className="flex justify-start">
            <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-lg">
              <Image
                src="/public/images/agnet-log.png"
                alt="Agent log preview"
                width={600}
                height={400}
                className="h-auto w-full"
              />
            </div>
          </div>

          <div>
            <h2 className="text-3xl font-bold leading-tight text-text-primary">
              Apply With More
              <br />
              Confidence, Every Time
            </h2>

            <div className="mt-10 flex flex-col gap-8">
              {features.map((feature) => (
                <div key={feature.title}>
                  <h3 className="text-base font-semibold text-text-primary">
                    {feature.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
