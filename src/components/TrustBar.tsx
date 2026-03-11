import { trustItems } from "@/constants/plans";

const TrustBar = () => (
  <section className="py-4 bg-primary/5 border-y border-border overflow-hidden">
    <div className="flex animate-trust-scroll whitespace-nowrap">
      {[...trustItems, ...trustItems].map((item, i) => (
        <span key={i} className="inline-flex items-center px-8 text-sm font-body font-medium text-muted-foreground">
          {item}
        </span>
      ))}
    </div>
  </section>
);

export default TrustBar;
