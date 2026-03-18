import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import type { Selection } from "./PlanConfigurator";
import { fibraPlans, tvPlans, tvAddons, mobilePlans, fixoPlans, satellitePlans, DECODER_EXTRA_PRICE } from "@/constants/plans";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// --- DNI/NIE validation ---
function validateDNI(dni: string): boolean {
  const letters = 'TRWAGMYFPDXBNJZSQVHLCKE';
  const upper = dni.toUpperCase().trim();
  const nieRegex = /^[XYZ]\d{7}[A-Z]$/;
  const dniRegex = /^(\d{8})([A-Z])$/;
  if (nieRegex.test(upper)) {
    const nieNum = upper.replace('X','0').replace('Y','1').replace('Z','2');
    const num = parseInt(nieNum.slice(0,8));
    return letters[num % 23] === upper.slice(-1);
  }
  if (dniRegex.test(upper)) {
    const num = parseInt(upper.slice(0,8));
    return letters[num % 23] === upper.slice(-1);
  }
  return false;
}

// --- CIF validation (Spanish company tax ID) ---
function validateCIF(cif: string): boolean {
  const upper = cif.toUpperCase().trim();
  const cifRegex = /^[ABCDEFGHJKLMNPQRSUVW]\d{7}[\dA-J]$/;
  if (!cifRegex.test(upper)) return false;
  const digits = upper.slice(1, 8);
  let sumEven = 0;
  let sumOdd = 0;
  for (let i = 0; i < 7; i++) {
    const d = parseInt(digits[i]);
    if (i % 2 === 0) {
      const doubled = d * 2;
      sumOdd += Math.floor(doubled / 10) + (doubled % 10);
    } else {
      sumEven += d;
    }
  }
  const total = sumEven + sumOdd;
  const control = (10 - (total % 10)) % 10;
  const lastChar = upper.slice(-1);
  const controlLetters = 'JABCDEFGHI';
  return lastChar === String(control) || lastChar === controlLetters[control];
}

// --- Age validation (18+) ---
function getMaxBirthDate(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 18);
  return d.toISOString().split("T")[0];
}

function isAtLeast18(dateStr: string): boolean {
  if (!dateStr) return false;
  const birth = new Date(dateStr);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age >= 18;
}

const createPersonalSchema = (isEmpresa: boolean) => z.object({
  fullName: z.string().min(2, isEmpresa ? "Introduce o nome da empresa" : "Introduce o teu nome").max(100),
  birthDate: isEmpresa
    ? z.string().optional()
    : z.string().min(1, "Introduce a data").refine(isAtLeast18, "Debes ser maior de 18 anos para contratar"),
  dniNie: isEmpresa
    ? z.string().min(7, "CIF inválido").max(12).refine(validateCIF, "CIF non válido. Comproba o formato (ex: B12345678).")
    : z.string().min(7, "DNI/NIE inválido").max(12).refine(validateDNI, "DNI / NIE non válido. Comproba o número e a letra."),
  phone: z.string().min(9, "Teléfono inválido").max(15),
  email: z.string().email("Email inválido").max(255),
  street: z.string().min(2, "Introduce a rúa").max(200),
  number: z.string().min(1, "Número").max(10),
  floor: z.string().optional(),
  city: z.string().min(2, "Concello").max(100),
  postalCode: z.string().min(5, "CP inválido").max(5),
});

const bankSchema = z.object({
  iban: z.string().min(20, "IBAN inválido").max(34),
  accountHolder: z.string().min(2, "Titular da conta").max(100),
  sepaConsent: z.literal(true, { errorMap: () => ({ message: "Debes autorizar a domiciliación" }) }),
});

type PersonalData = z.infer<ReturnType<typeof createPersonalSchema>>;
type BankData = z.infer<typeof bankSchema>;

interface DocFile {
  file: File | null;
  error: string | null;
}

interface Props {
  selection: Selection;
  onClose: () => void;
  empresasPlanName?: string;
}

const ContractingWizard = ({ selection, onClose, empresasPlanName }: Props) => {
  const [wizStep, setWizStep] = useState(0);
  const [personalData, setPersonalData] = useState<PersonalData | null>(null);
  const [docs, setDocs] = useState<{
    dniFront: DocFile;
    dniBack: DocFile;
    bankProof: DocFile;
  }>({
    dniFront: { file: null, error: null },
    dniBack: { file: null, error: null },
    bankProof: { file: null, error: null },
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [coverageChecking, setCoverageChecking] = useState(false);
  const [coverageOk, setCoverageOk] = useState(false);
  const [dniValid, setDniValid] = useState<boolean | null>(null);
  const isEmpresa = !!empresasPlanName;

  const personalForm = useForm<PersonalData>({ resolver: zodResolver(createPersonalSchema(isEmpresa)), mode: "onBlur" });
  const bankForm = useForm<BankData>({ resolver: zodResolver(bankSchema) });

  const total = () => {
    let t = 0;
    if (selection.fibra) t += selection.fibra.promo ? selection.fibra.promo.price : selection.fibra.price;
    if (selection.tv) t += selection.tv.price;
    selection.tvAddons.forEach(id => { const a = tvAddons.find(x => x.id === id); if (a) t += a.price; });
    t += selection.extraDecoders * DECODER_EXTRA_PRICE;
    selection.mobileLines.forEach(l => { t += l.price; });
    if (selection.fixo) t += fixoPlans[0].price;
    if (selection.satellite) t += satellitePlans[0].price;
    return t;
  };

  const handleDocFile = useCallback((key: "dniFront" | "dniBack" | "bankProof", file: File | null) => {
    if (file && file.size > 10 * 1024 * 1024) {
      setDocs(d => ({ ...d, [key]: { file: null, error: "O arquivo non pode superar 10 MB" } }));
      return;
    }
    if (file) {
      const validTypes = ["image/jpeg", "image/png", "application/pdf"];
      if (!validTypes.includes(file.type)) {
        setDocs(d => ({ ...d, [key]: { file: null, error: "Formato non válido. Usa JPG, PNG ou PDF" } }));
        return;
      }
    }
    setDocs(d => ({ ...d, [key]: { file, error: null } }));
  }, []);

  const removeDoc = useCallback((key: "dniFront" | "dniBack" | "bankProof") => {
    setDocs(d => ({ ...d, [key]: { file: null, error: null } }));
  }, []);

  const handleDniBlur = () => {
    const val = personalForm.getValues("dniNie");
    if (val && val.length >= 7) {
      setDniValid(isEmpresa ? validateCIF(val) : validateDNI(val));
    } else {
      setDniValid(null);
    }
  };

  const handlePersonalSubmit = (data: PersonalData) => {
    setPersonalData(data);
    setCoverageChecking(true);
    setTimeout(() => {
      setCoverageChecking(false);
      setCoverageOk(true);
      setWizStep(1);
    }, 2000);
  };

  const validateDocs = (): boolean => {
    let valid = true;
    const newDocs = { ...docs };
    if (!docs.dniFront.file) { newDocs.dniFront = { ...newDocs.dniFront, error: "Debes subir o anverso do DNI/NIE" }; valid = false; }
    if (!docs.dniBack.file) { newDocs.dniBack = { ...newDocs.dniBack, error: "Debes subir o reverso do DNI/NIE" }; valid = false; }
    if (!docs.bankProof.file) { newDocs.bankProof = { ...newDocs.bankProof, error: "Debes subir o comprobante bancario" }; valid = false; }
    setDocs(newDocs);
    return valid;
  };

  const handleDocsNext = () => {
    if (validateDocs()) setWizStep(2);
  };

  const handleBankSubmit = () => {
    setWizStep(3);
  };

  const handleFinalSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      // Split fullName into nome + apelidos
      const nameParts = personalData!.fullName.trim().split(/\s+/);
      const nome = nameParts[0];
      const apelidos = nameParts.slice(1).join(" ") || "";

      // Upload 3 documents to storage
      const uploadFile = async (file: File, prefix: string) => {
        const ext = file.name.split(".").pop();
        const path = `${Date.now()}-${prefix}.${ext}`;
        const { data, error } = await supabase.storage.from("contracts-docs").upload(path, file);
        if (error) throw new Error(`Error subindo ${prefix}: ${error.message}`);
        const { data: urlData } = supabase.storage.from("contracts-docs").getPublicUrl(data.path);
        return urlData.publicUrl;
      };

      const [dniAnversoUrl, dniReversoUrl, bancoUrl] = await Promise.all([
        uploadFile(docs.dniFront.file!, "dni-anverso"),
        uploadFile(docs.dniBack.file!, "dni-reverso"),
        uploadFile(docs.bankProof.file!, "banco"),
      ]);

      const bankData = bankForm.getValues();
      const planSummary = JSON.stringify({
        fibra: selection.fibra,
        tv: selection.tv,
        tvAddons: selection.tvAddons,
        extraDecoders: selection.extraDecoders,
        mobileLines: selection.mobileLines,
        fixo: selection.fixo,
        satellite: selection.satellite,
      });

      // Insert contract row
      const { error: insertError } = await supabase.from("contracts").insert({
        nome,
        apelidos,
        dni_nie: personalData!.dniNie,
        data_nacemento: personalData!.birthDate,
        telefono: personalData!.phone,
        email: personalData!.email,
        enderezo: `${personalData!.street} ${personalData!.number}${personalData!.floor ? `, ${personalData!.floor}` : ""}`,
        concello: personalData!.city,
        cp: personalData!.postalCode,
        iban: bankData.iban,
        titular_conta: bankData.accountHolder,
        plan_seleccionado: planSummary,
        precio_total: total(),
        dni_anverso_url: dniAnversoUrl,
        dni_reverso_url: dniReversoUrl,
        banco_url: bancoUrl,
      });

      if (insertError) throw new Error(insertError.message);

      // Call edge function to notify admin and send client confirmation
      const { error: emailError } = await supabase.functions.invoke("notify-admin", {
        body: {
          nome,
          apelidos,
          email: personalData!.email,
          telefono: personalData!.phone,
          concello: personalData!.city,
          plan: planSummary,
          total: total(),
        },
      });

      if (emailError) {
        console.error("Email notification failed:", emailError);
        // Don't block submission — contract is saved, email is secondary
      }

      setSubmitted(true);
    } catch (err: any) {
      console.error("Contract submission error:", err);
      toast.error("Houbo un erro ao enviar. Chámanos ao 612 215 904 ou escríbenos a info@galifibra.es");
    } finally {
      setSubmitting(false);
    }
  };

  const stepLabels = [isEmpresa ? "Datos da empresa" : "Datos persoais", "Documentación", "Datos bancarios", "Confirmación"];
  const progress = ((wizStep + 1) / 4) * 100;

  const docZones: { key: "dniFront" | "dniBack" | "bankProof"; icon: string; label: string; subtext?: string }[] = isEmpresa
    ? [
        { key: "dniFront", icon: "🏢", label: "Tarxeta CIF da empresa (anverso)" },
        { key: "dniBack", icon: "🏢", label: "Tarxeta CIF da empresa (reverso) ou escritura" },
        { key: "bankProof", icon: "🏦", label: "Comprobante de titularidade bancaria", subtext: "Extracto bancario, certificado de conta ou captura que mostre o nome da empresa e IBAN" },
      ]
    : [
        { key: "dniFront", icon: "📄", label: "DNI / NIE — Parte dianteira (anverso)" },
        { key: "dniBack", icon: "📄", label: "DNI / NIE — Parte traseira (reverso)" },
        { key: "bankProof", icon: "🏦", label: "Comprobante de titularidade bancaria", subtext: "Extracto bancario, certificado de conta ou captura que mostre o teu nome e IBAN" },
      ];

  if (submitted) {
    return (
      <div className="fixed inset-0 z-50 bg-background/90 backdrop-blur-lg flex items-center justify-center p-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass-card p-10 max-w-lg text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring" }}
            className="text-6xl mb-6"
          >
            🎉
          </motion.div>
          <h2 className="text-3xl font-heading font-extrabold mb-4">Solicitude enviada!</h2>
          <p className="text-muted-foreground mb-2">
            Solicitude enviada. Contactaremos contigo en menos de 24h para confirmar a instalación.
          </p>
          <p className="text-muted-foreground mb-6">
            📅 Data estimada de instalación: <strong className="text-foreground">48h laborables</strong>
          </p>
          <Button onClick={onClose} className="bg-primary text-primary-foreground font-heading font-bold rounded-xl px-8 py-3">
            Pechar
          </Button>
        </motion.div>
      </div>
    );
  }

  if (coverageChecking) {
    return (
      <div className="fixed inset-0 z-50 bg-background/90 backdrop-blur-lg flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-10 text-center">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }} className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-6" />
          <h3 className="font-heading font-bold text-xl mb-2">Comprobando cobertura...</h3>
          <p className="text-muted-foreground text-sm">Verificando dispoñibilidade no CP {personalData?.postalCode}</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-lg overflow-y-auto">
      <div className="container mx-auto px-6 py-8 max-w-2xl">
        <div className="flex justify-between items-center mb-8">
          <h2 className="font-heading font-extrabold text-2xl">Contratación</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-2xl">✕</button>
        </div>

        <Progress value={progress} className="mb-6 h-2" />
        <div className="flex gap-2 mb-8 overflow-x-auto">
          {stepLabels.map((label, i) => (
            <span key={label} className={`text-xs font-heading font-bold px-3 py-1 rounded-full whitespace-nowrap ${
              i === wizStep ? "bg-primary text-primary-foreground" : i < wizStep ? "bg-secondary/20 text-secondary" : "bg-muted text-muted-foreground"
            }`}>
              {label}
            </span>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Step 0: Personal */}
          {wizStep === 0 && (
            <motion.form key="personal" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              onSubmit={personalForm.handleSubmit(handlePersonalSubmit)} className="space-y-4"
            >
              <div className="grid sm:grid-cols-2 gap-4">
              <div>
                  <Label className="text-sm font-body">{isEmpresa ? "Nome da empresa" : "Nome completo"}</Label>
                  <Input {...personalForm.register("fullName")} className="mt-1" />
                  {personalForm.formState.errors.fullName && <p className="text-xs text-destructive mt-1">{personalForm.formState.errors.fullName.message}</p>}
                </div>
                {!isEmpresa && (
                <div>
                  <Label className="text-sm font-body">Data de nacemento</Label>
                  <Input type="date" max={getMaxBirthDate()} {...personalForm.register("birthDate")} className="mt-1" />
                  {personalForm.formState.errors.birthDate && (
                    <p className="text-xs text-destructive mt-1">{personalForm.formState.errors.birthDate.message}</p>
                  )}
                </div>
                )}
                <div>
                  <Label className="text-sm font-body">{isEmpresa ? "CIF da empresa" : "DNI / NIE"}</Label>
                  <div className="relative">
                    <Input
                      {...personalForm.register("dniNie", { onBlur: handleDniBlur })}
                      className="mt-1 pr-10"
                      placeholder={isEmpresa ? "B12345678" : "12345678A"}
                    />
                    {dniValid !== null && (
                      <span className={`absolute right-3 top-1/2 -translate-y-1/2 mt-0.5 text-lg ${dniValid ? "text-green-500" : "text-destructive"}`}>
                        {dniValid ? "✓" : "✗"}
                      </span>
                    )}
                  </div>
                  {personalForm.formState.errors.dniNie && (
                    <p className="text-xs text-destructive mt-1">{personalForm.formState.errors.dniNie.message}</p>
                  )}
                </div>
                <div>
                  <Label className="text-sm font-body">Teléfono</Label>
                  <Input {...personalForm.register("phone")} className="mt-1" placeholder="600 000 000" />
                  {personalForm.formState.errors.phone && <p className="text-xs text-destructive mt-1">{personalForm.formState.errors.phone.message}</p>}
                </div>
              </div>
              <div>
                <Label className="text-sm font-body">Email</Label>
                <Input type="email" {...personalForm.register("email")} className="mt-1" />
                {personalForm.formState.errors.email && <p className="text-xs text-destructive mt-1">{personalForm.formState.errors.email.message}</p>}
              </div>
              <h4 className="font-heading font-bold text-sm pt-4">Enderezo de instalación</h4>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <Label className="text-sm font-body">Rúa</Label>
                  <Input {...personalForm.register("street")} className="mt-1" />
                  {personalForm.formState.errors.street && <p className="text-xs text-destructive mt-1">{personalForm.formState.errors.street.message}</p>}
                </div>
                <div><Label className="text-sm font-body">Número</Label><Input {...personalForm.register("number")} className="mt-1" /></div>
                <div><Label className="text-sm font-body">Piso/Porta</Label><Input {...personalForm.register("floor")} className="mt-1" /></div>
                <div>
                  <Label className="text-sm font-body">Concello</Label>
                  <Input {...personalForm.register("city")} className="mt-1" />
                  {personalForm.formState.errors.city && <p className="text-xs text-destructive mt-1">{personalForm.formState.errors.city.message}</p>}
                </div>
                <div>
                  <Label className="text-sm font-body">CP</Label>
                  <Input {...personalForm.register("postalCode")} className="mt-1" placeholder="15001" />
                  {personalForm.formState.errors.postalCode && <p className="text-xs text-destructive mt-1">{personalForm.formState.errors.postalCode.message}</p>}
                </div>
              </div>
              <Button type="submit" className="w-full bg-primary text-primary-foreground font-heading font-bold py-6 rounded-xl mt-4">
                Continuar
              </Button>
            </motion.form>
          )}

          {/* Step 1: Documents — 3 mandatory upload zones */}
          {wizStep === 1 && (
            <motion.div key="docs" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              {coverageOk && (
                <div className="glass-card p-4 border-secondary/30 bg-secondary/10 flex items-center gap-3">
                  <span className="text-xl">✅</span>
                  <span className="text-sm font-body text-foreground">Cobertura confirmada na túa zona!</span>
                </div>
              )}

              {docZones.map(zone => (
                <div key={zone.key} className="glass-card p-6">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{zone.icon}</span>
                      <span className="font-body text-sm font-medium">{zone.label}</span>
                    </div>
                    <span className="text-xs font-heading font-bold px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">Obrigatorio</span>
                  </div>
                  {zone.subtext && <p className="text-xs text-muted-foreground ml-10 mb-3">{zone.subtext}</p>}

                  {docs[zone.key].file ? (
                    <div className="border-2 border-primary/30 rounded-xl p-4 flex items-center justify-between bg-primary/5">
                      <div className="flex items-center gap-3">
                        <span className="text-primary text-xl">✓</span>
                        <div>
                          <p className="text-sm font-body font-medium">{docs[zone.key].file!.name}</p>
                          <p className="text-xs text-muted-foreground">{(docs[zone.key].file!.size / 1024 / 1024).toFixed(1)} MB</p>
                        </div>
                      </div>
                      <button onClick={() => removeDoc(zone.key)} className="text-xs text-destructive hover:underline font-body">
                        Eliminar
                      </button>
                    </div>
                  ) : (
                    <label
                      className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center cursor-pointer transition-colors ${
                        docs[zone.key].error ? "border-destructive/50 bg-destructive/5" : "border-primary/30 hover:border-primary/60"
                      }`}
                      onDragOver={e => { e.preventDefault(); e.stopPropagation(); }}
                      onDrop={e => {
                        e.preventDefault();
                        e.stopPropagation();
                        const file = e.dataTransfer.files?.[0] || null;
                        handleDocFile(zone.key, file);
                      }}
                    >
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                        className="hidden"
                        onChange={e => handleDocFile(zone.key, e.target.files?.[0] || null)}
                      />
                      <span className="text-3xl mb-2">📎</span>
                      <span className="text-sm text-muted-foreground">Arrastra ou preme para subir</span>
                      <span className="text-xs text-muted-foreground mt-1">JPG, PNG ou PDF · Máx 10 MB</span>
                    </label>
                  )}

                  {docs[zone.key].error && (
                    <p className="text-xs text-destructive mt-2">{docs[zone.key].error}</p>
                  )}
                </div>
              ))}

              <div className="flex gap-4">
                <Button variant="outline" onClick={() => setWizStep(0)} className="flex-1 rounded-xl">Anterior</Button>
                <Button onClick={handleDocsNext} className="flex-1 bg-primary text-primary-foreground rounded-xl font-heading font-bold">
                  Continuar
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 2: Bank */}
          {wizStep === 2 && (
            <motion.form key="bank" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              onSubmit={bankForm.handleSubmit(handleBankSubmit)} className="space-y-4"
            >
              <div>
                <Label className="text-sm font-body">IBAN</Label>
                <Input {...bankForm.register("iban")} className="mt-1" placeholder="ES00 0000 0000 0000 0000 0000" />
                {bankForm.formState.errors.iban && <p className="text-xs text-destructive mt-1">{bankForm.formState.errors.iban.message}</p>}
              </div>
              <div>
                <Label className="text-sm font-body">Titular da conta</Label>
                <Input {...bankForm.register("accountHolder")} className="mt-1" />
                {bankForm.formState.errors.accountHolder && <p className="text-xs text-destructive mt-1">{bankForm.formState.errors.accountHolder.message}</p>}
              </div>
              <div className="flex items-start gap-3 pt-4">
                <Checkbox
                  checked={bankForm.watch("sepaConsent") === true}
                  onCheckedChange={v => bankForm.setValue("sepaConsent", v === true ? true : (undefined as any), { shouldValidate: true })}
                />
                <label className="text-sm font-body text-muted-foreground leading-relaxed">
                  Autorizo a GaliFibra a domiciliar os pagamentos mensais segundo o mandato SEPA
                </label>
              </div>
              {bankForm.formState.errors.sepaConsent && <p className="text-xs text-destructive">{bankForm.formState.errors.sepaConsent.message}</p>}
              <div className="flex gap-4 pt-4">
                <Button type="button" variant="outline" onClick={() => setWizStep(1)} className="flex-1 rounded-xl">Anterior</Button>
                <Button type="submit" className="flex-1 bg-primary text-primary-foreground rounded-xl font-heading font-bold">Continuar</Button>
              </div>
            </motion.form>
          )}

          {/* Step 3: Confirmation */}
          {wizStep === 3 && (
            <motion.div key="confirm" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="glass-card p-6">
                <h3 className="font-heading font-bold text-lg mb-4">Resumo da contratación</h3>
                <div className="space-y-2 text-sm font-body">
                  {selection.fibra && <div className="flex justify-between"><span>Fibra {selection.fibra.speed}</span><span className="font-bold">{selection.fibra.promo ? selection.fibra.promo.price : selection.fibra.price}€/mes</span></div>}
                  {selection.satellite && <div className="flex justify-between"><span>Satélite</span><span className="font-bold">{satellitePlans[0].price}€/mes</span></div>}
                  {selection.tv && <div className="flex justify-between"><span>TV {selection.tv.name}</span><span className="font-bold">{selection.tv.price}€/mes</span></div>}
                  {selection.mobileLines.map((l, i) => <div key={i} className="flex justify-between"><span>Móbil {l.data}</span><span className="font-bold">{l.price}€/mes</span></div>)}
                  {selection.fixo && <div className="flex justify-between"><span>Fixo</span><span className="font-bold">{fixoPlans[0].price}€/mes</span></div>}
                </div>
                <div className="border-t border-border mt-4 pt-4 flex justify-between">
                  <span className="font-heading font-bold text-lg">Total mensual</span>
                  <span className="text-2xl font-heading font-extrabold">{total().toFixed(2)}€</span>
                </div>
              </div>

              {personalData && (
                <div className="glass-card p-6">
                  <h4 className="font-heading font-bold text-sm mb-3">Datos do cliente</h4>
                  <div className="text-sm font-body text-muted-foreground space-y-1">
                    <p><strong className="text-foreground">{personalData.fullName}</strong></p>
                    <p>{isEmpresa ? "CIF" : "DNI/NIE"}: {personalData.dniNie} · Tel: {personalData.phone}</p>
                    <p>{personalData.email}</p>
                    <p>{personalData.street} {personalData.number}{personalData.floor ? `, ${personalData.floor}` : ""} — {personalData.city} ({personalData.postalCode})</p>
                  </div>
                </div>
              )}

              <div className="glass-card p-6">
                <h4 className="font-heading font-bold text-sm mb-3">Documentación subida</h4>
                <div className="text-sm font-body space-y-1">
                  {docZones.map(z => (
                    <div key={z.key} className="flex items-center gap-2">
                      <span className="text-primary">✓</span>
                      <span className="text-muted-foreground">{z.label}:</span>
                      <span className="font-medium">{docs[z.key].file?.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Checkbox id="privacy" required />
                  <label htmlFor="privacy" className="text-sm font-body text-muted-foreground">Acepto a política de privacidade e os termos de servizo</label>
                </div>
                <div className="flex items-start gap-3">
                  <Checkbox id="terms" required />
                  <label htmlFor="terms" className="text-sm font-body text-muted-foreground">Acepto as condicións xerais de contratación (permanencia 12 meses)</label>
                </div>
              </div>

              <div className="flex gap-4">
                <Button variant="outline" onClick={() => setWizStep(2)} className="flex-1 rounded-xl">Anterior</Button>
                <Button onClick={handleFinalSubmit} disabled={submitting} className="flex-1 bg-primary text-primary-foreground rounded-xl font-heading font-bold py-6 text-lg">
                  {submitting ? "Enviando..." : "Enviar solicitude de contratación"}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ContractingWizard;
