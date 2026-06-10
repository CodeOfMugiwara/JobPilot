import Image from "next/image";

const features = [
  {
    title: "Find jobs that actually fit",
    description:
      "Search by title and location or paste a job link. Get matched roles you can quickly scan.",
  },
  {
    title: "Know the Company Before You Apply",
    description:
      "Stop guessing what a company is about. JobPilot browses their site and gives you everything you need to apply with confidence.",
  },
  {
    title: "Keep track of every application",
    description:
      "Keep a clear view of every job you've found, tailored. Your activity and progress all stay in one simple place.",
  },
];

export function Features() {
  return (
    <section className="bg-surface-secondary py-24">
      <div className="mx-auto max-w-[1440px] px-6">
        <div className="grid grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl font-bold leading-tight text-text-primary">
              Manage Your Job
              <br />
              Search With Ease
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

          <div className="flex justify-end">
            <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-lg">
              <Image
                src="/public/images/jobs-lists.png"
                alt="Jobs list preview"
                width={600}
                height={400}
                className="h-auto w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
