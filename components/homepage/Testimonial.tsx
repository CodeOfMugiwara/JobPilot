import Image from "next/image";

export function Testimonial() {
  return (
    <section className="bg-surface-secondary py-24">
      <div className="mx-auto max-w-[1440px] px-6 text-center">
        <p className="text-xs font-semibold tracking-widest text-accent uppercase">
          Success Stories
        </p>

        <blockquote className="mx-auto mt-6 max-w-2xl text-xl leading-relaxed text-text-primary">
          &ldquo;I used to spend my evenings copy-pasting resumes. Now I open
          my dashboard to see interviews waiting. It feels like cheating. Had 3
          offers on the table simultaneously.&rdquo;
        </blockquote>

        <div className="mt-8 flex items-center justify-center gap-3">
          <div className="h-10 w-10 overflow-hidden rounded-full bg-surface-tertiary">
            <Image
              src="/public/images/user-icon.png"
              alt="Tom Wilson"
              width={40}
              height={40}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-text-primary">
              Tom Wilson
            </p>
            <p className="text-xs text-text-muted">Junior Developer</p>
          </div>
        </div>
      </div>
    </section>
  );
}
