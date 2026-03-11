import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Contract {
  id: string;
  created_at: string;
  nome: string;
  apelidos: string;
  dni_nie: string;
  data_nacemento: string;
  telefono: string;
  email: string;
  enderezo: string;
  concello: string;
  cp: string;
  iban: string;
  titular_conta: string;
  plan_seleccionado: string;
  precio_total: number;
  status: string;
  dni_anverso_url: string | null;
  dni_reverso_url: string | null;
  banco_url: string | null;
}

const statusColors: Record<string, string> = {
  pendente: "bg-yellow-100 text-yellow-800",
  "en proceso": "bg-blue-100 text-blue-800",
  instalado: "bg-green-100 text-green-800",
  cancelado: "bg-red-100 text-red-800",
};

const Admin = () => {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [selected, setSelected] = useState<Contract | null>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  const fetchContracts = useCallback(async () => {
    const { data } = await supabase
      .from("contracts")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setContracts(data as Contract[]);
  }, []);

  useEffect(() => {
    if (session) fetchContracts();
  }, [session, fetchContracts]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const { error } = await supabase.auth.signInWithPassword({ email: loginEmail, password: loginPassword });
    if (error) setLoginError(error.message);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from("contracts").update({ status }).eq("id", id);
    setContracts(prev => prev.map(c => c.id === id ? { ...c, status } : c));
  };

  const exportCSV = () => {
    const headers = ["Data", "Nome", "Apelidos", "DNI", "Teléfono", "Email", "Concello", "CP", "IBAN", "Plan", "Prezo", "Estado"];
    const rows = contracts.map(c => [
      new Date(c.created_at).toLocaleDateString("gl-ES"),
      c.nome, c.apelidos, c.dni_nie, c.telefono, c.email, c.concello, c.cp, c.iban,
      c.plan_seleccionado, c.precio_total.toFixed(2), c.status,
    ]);
    const csv = [headers.join(","), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contratos-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pendingCount = contracts.filter(c => c.status === "pendente").length;

  const parsePlan = (planStr: string) => {
    try { return JSON.parse(planStr); } catch { return null; }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <form onSubmit={handleLogin} className="w-full max-w-sm space-y-4">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-heading font-extrabold">Admin GaliFibra</h1>
            <p className="text-sm text-muted-foreground">Accede co teu email autorizado</p>
          </div>
          <Input type="email" placeholder="Email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required />
          <Input type="password" placeholder="Contrasinal" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required />
          {loginError && <p className="text-xs text-destructive">{loginError}</p>}
          <Button type="submit" className="w-full bg-primary text-primary-foreground font-heading font-bold">Entrar</Button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-[#1a6b4a] text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-heading font-extrabold">GaliFibra Admin</h1>
          {pendingCount > 0 && (
            <Badge className="bg-yellow-400 text-yellow-900 font-heading">{pendingCount} contratos novos</Badge>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={exportCSV} className="text-white border-white/30 hover:bg-white/10 text-sm">
            📥 Exportar CSV
          </Button>
          <Button variant="ghost" onClick={handleLogout} className="text-white/70 hover:text-white text-sm">
            Saír
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Mobile: Cards */}
        {isMobile ? (
          <div className="space-y-4">
            {contracts.map(c => (
              <div key={c.id} onClick={() => setSelected(c)} className="bg-card rounded-xl border p-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-heading font-bold">{c.nome} {c.apelidos}</p>
                    <p className="text-xs text-muted-foreground">{new Date(c.created_at).toLocaleDateString("gl-ES")}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-heading font-bold ${statusColors[c.status] || ""}`}>
                    {c.status}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{c.telefono} · {c.concello}</p>
                <p className="text-lg font-heading font-extrabold mt-1">{c.precio_total.toFixed(2)}€/mes</p>
                <div className="mt-2" onClick={e => e.stopPropagation()}>
                  <Select value={c.status} onValueChange={v => updateStatus(c.id, v)}>
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pendente">Pendente</SelectItem>
                      <SelectItem value="en proceso">En proceso</SelectItem>
                      <SelectItem value="instalado">Instalado</SelectItem>
                      <SelectItem value="cancelado">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Desktop: Table */
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>Teléfono</TableHead>
                <TableHead>Concello</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Prezo</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Accións</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contracts.map(c => {
                const plan = parsePlan(c.plan_seleccionado);
                return (
                  <TableRow key={c.id} className="cursor-pointer" onClick={() => setSelected(c)}>
                    <TableCell className="text-sm">{new Date(c.created_at).toLocaleDateString("gl-ES")}</TableCell>
                    <TableCell className="font-medium">{c.nome} {c.apelidos}</TableCell>
                    <TableCell className="text-sm">{c.telefono}</TableCell>
                    <TableCell className="text-sm">{c.concello}</TableCell>
                    <TableCell className="text-sm">{plan?.fibra?.speed || "—"}</TableCell>
                    <TableCell className="font-bold">{c.precio_total.toFixed(2)}€</TableCell>
                    <TableCell>
                      <span className={`text-xs px-2 py-1 rounded-full font-heading font-bold ${statusColors[c.status] || ""}`}>
                        {c.status}
                      </span>
                    </TableCell>
                    <TableCell onClick={e => e.stopPropagation()}>
                      <Select value={c.status} onValueChange={v => updateStatus(c.id, v)}>
                        <SelectTrigger className="h-8 text-xs w-32"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pendente">Pendente</SelectItem>
                          <SelectItem value="en proceso">En proceso</SelectItem>
                          <SelectItem value="instalado">Instalado</SelectItem>
                          <SelectItem value="cancelado">Cancelado</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}

        {contracts.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-4xl mb-4">📋</p>
            <p className="font-heading font-bold">Aínda non hai contratos</p>
          </div>
        )}
      </div>

      {/* Detail modal */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">Detalle do contrato</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div><span className="text-muted-foreground">Nome:</span> <strong>{selected.nome} {selected.apelidos}</strong></div>
                <div><span className="text-muted-foreground">DNI/NIE:</span> <strong>{selected.dni_nie}</strong></div>
                <div><span className="text-muted-foreground">Data nacemento:</span> <strong>{selected.data_nacemento}</strong></div>
                <div><span className="text-muted-foreground">Teléfono:</span> <strong>{selected.telefono}</strong></div>
                <div><span className="text-muted-foreground">Email:</span> <strong>{selected.email}</strong></div>
                <div><span className="text-muted-foreground">Enderezo:</span> <strong>{selected.enderezo}</strong></div>
                <div><span className="text-muted-foreground">Concello:</span> <strong>{selected.concello}</strong></div>
                <div><span className="text-muted-foreground">CP:</span> <strong>{selected.cp}</strong></div>
                <div><span className="text-muted-foreground">IBAN:</span> <strong>{selected.iban}</strong></div>
                <div><span className="text-muted-foreground">Titular:</span> <strong>{selected.titular_conta}</strong></div>
                <div><span className="text-muted-foreground">Prezo total:</span> <strong>{selected.precio_total.toFixed(2)}€/mes</strong></div>
                <div><span className="text-muted-foreground">Estado:</span> <strong className="capitalize">{selected.status}</strong></div>
              </div>

              {/* Plan details */}
              {(() => {
                const plan = parsePlan(selected.plan_seleccionado);
                if (!plan) return null;
                return (
                  <div className="bg-muted/30 rounded-lg p-4">
                    <h4 className="font-heading font-bold text-sm mb-2">Plan contratado</h4>
                    <div className="text-sm space-y-1">
                      {plan.fibra && <p>Fibra: {plan.fibra.speed}</p>}
                      {plan.tv && <p>TV: {plan.tv.name}</p>}
                      {plan.mobileLines?.map((l: any, i: number) => <p key={i}>Móbil: {l.data}</p>)}
                      {plan.fixo && <p>Fixo: Sí</p>}
                      {plan.satellite && <p>Satélite: Sí</p>}
                    </div>
                  </div>
                );
              })()}

              {/* Documents */}
              <div>
                <h4 className="font-heading font-bold text-sm mb-3">Documentación</h4>
                <div className="grid sm:grid-cols-3 gap-4">
                  {[
                    { label: "DNI Anverso", url: selected.dni_anverso_url },
                    { label: "DNI Reverso", url: selected.dni_reverso_url },
                    { label: "Comprobante bancario", url: selected.banco_url },
                  ].map(doc => (
                    <div key={doc.label} className="border rounded-lg p-3">
                      <p className="text-xs text-muted-foreground mb-2">{doc.label}</p>
                      {doc.url ? (
                        doc.url.endsWith(".pdf") ? (
                          <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-primary text-sm hover:underline">
                            📄 Ver PDF
                          </a>
                        ) : (
                          <a href={doc.url} target="_blank" rel="noopener noreferrer">
                            <img src={doc.url} alt={doc.label} className="w-full h-24 object-cover rounded" />
                          </a>
                        )
                      ) : (
                        <p className="text-xs text-muted-foreground">Non dispoñible</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;
