const Footer = () => (
  <footer className="py-12 border-t border-border bg-muted/20">
    <div className="container mx-auto px-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="text-center md:text-left">
          <h3 className="font-heading font-extrabold text-xl">GaliFibra</h3>
          <p className="text-sm text-muted-foreground font-body mt-1">Distribuidores Oficiais Xanela en Galicia</p>
          <p className="text-sm text-muted-foreground font-body mt-1">📞 612 215 904 · 📧 info@galifibra.es</p>
        </div>
        <div className="flex gap-6 text-sm text-muted-foreground font-body">
          <a href="#" className="hover:text-foreground transition-colors">Aviso legal</a>
          <a href="#" className="hover:text-foreground transition-colors">Privacidade</a>
          <a href="#" className="hover:text-foreground transition-colors">Cookies</a>
        </div>
      </div>
      <div className="mt-8 pt-6 border-t border-border text-center">
        <p className="text-xs text-muted-foreground font-body">
          *Prezo de 15€/mes condicionado á contratación doutros produtos Xanela, permanencia mínima de 15 meses e demais condicións comerciais aplicables. | GaliFibra é distribuidor oficial de Xanela — a túa fibra.
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
