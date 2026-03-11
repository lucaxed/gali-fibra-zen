import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ScrollReveal from "./ScrollReveal";

const Contact = () => {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <section id="contact" className="py-20 md:py-32">
      <div className="container mx-auto px-6 max-w-2xl">
        <ScrollReveal>
          <h2 className="text-3xl md:text-5xl font-heading font-extrabold text-center mb-4">
            Contacta <span className="text-gradient">con nós</span>
          </h2>
          <p className="text-center text-muted-foreground mb-4 max-w-lg mx-auto">
            Temos ganas de falar contigo. Escríbenos e chamámoste en menos de 2 horas.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-4 text-sm text-muted-foreground font-body">
            <a href="tel:+34612215904" className="hover:text-foreground transition-colors">📞 612 215 904</a>
            <a href="mailto:info@galifibra.es" className="hover:text-foreground transition-colors">📧 info@galifibra.es</a>
            <a href="https://wa.me/34612215904" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">💬 WhatsApp</a>
          </div>
          <div className="flex justify-center mb-10">
            <div className="glass-card px-5 py-2 text-sm font-body text-muted-foreground">
              📞 Luns a Venres · 9:00 – 20:00 · Sábados · 10:00 – 14:00
            </div>
          </div>
        </ScrollReveal>
        <ScrollReveal>
          <form onSubmit={handleSubmit} className="glass-card p-8 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label className="text-sm font-body">Nome</Label><Input className="mt-1" required /></div>
              <div><Label className="text-sm font-body">Teléfono</Label><Input className="mt-1" required /></div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label className="text-sm font-body">Concello</Label><Input className="mt-1" /></div>
              <div><Label className="text-sm font-body">Produto de interese</Label>
                <select className="mt-1 w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
                  <option>Fibra</option>
                  <option>Fibra + TV</option>
                  <option>Fibra + Móbil</option>
                  <option>Paquete completo</option>
                  <option>Satélite</option>
                  <option>Outro</option>
                </select>
              </div>
            </div>
            <div><Label className="text-sm font-body">Mensaxe</Label><Textarea className="mt-1" rows={4} /></div>
            <Button type="submit" className="w-full bg-primary text-primary-foreground font-heading font-bold py-6 rounded-xl text-lg" disabled={sent}>
              {sent ? "✓ Mensaxe enviada!" : "Enviar mensaxe"}
            </Button>
          </form>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default Contact;
