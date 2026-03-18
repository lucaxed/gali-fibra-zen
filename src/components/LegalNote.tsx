import { cn } from "@/lib/utils";

interface LegalNoteProps {
  color?: "dark" | "light" | "muted";
  className?: string;
}

const LEGAL_TEXT =
  "*Prezo de 15€/mes condicionado á contratación doutros produtos Xanela, permanencia mínima de 15 meses e demais condicións comerciais aplicables.";

const LegalNote = ({ color = "light", className }: LegalNoteProps) => (
  <span
    className={cn(
      "block text-[0.68rem] italic leading-[1.4]",
      color === "dark" && "text-white/45",
      color === "light" && "text-muted-foreground",
      color === "muted" && "text-muted-foreground text-[0.65rem]",
      className
    )}
  >
    {LEGAL_TEXT}
  </span>
);

export default LegalNote;
