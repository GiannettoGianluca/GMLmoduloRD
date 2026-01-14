import React, { useState } from 'react';
import { FormData, initialFormData } from './types';
import { exportToWord } from './utils/wordExport';

const formatEuro = (value: string | number) => {
  if (value === '' || value === undefined || value === null) return '';
  const num = value.toString().replace(/\./g, '').replace(',', '.');
  if (isNaN(Number(num))) return value;
  return Number(num).toLocaleString('it-IT');
};

const App: React.FC = () => {
  const [data, setData] = useState<FormData>(initialFormData);
  const [view, setView] = useState<'form' | 'summary'>('form');
  const [isExporting, setIsExporting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setData(prev => ({ ...prev, [name]: checked }));
    } else if (['annualIncome', 'savingsCapacity', 'debtResidual', 'debtInstallment', 'pensionFundAmount'].includes(name)) {
      const rawValue = value.replace(/\./g, '');
      if (rawValue === '' || !isNaN(Number(rawValue))) {
          setData(prev => ({ ...prev, [name]: rawValue }));
      }
    } else {
      setData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleReset = () => {
    if(confirm("Sei sicuro di voler cancellare tutti i dati?")) {
      setData(initialFormData);
      setView('form');
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportToWord(data);
    } catch (error) {
      console.error("Export failed", error);
      alert("Errore durante l'export.");
    } finally {
      setIsExporting(false);
    }
  };

  const SectionTitle = ({ icon, title }: { icon: string, title: string }) => (
    <div className="flex items-center gap-2 mb-4 border-b pb-2 border-gray-200 mt-8">
      <i className={`fas ${icon} text-generali-red text-lg`}></i>
      <h3 className="text-lg font-bold text-gray-800 uppercase tracking-wide">{title}</h3>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-12 scroll-container">
      <header className="bg-white shadow-md border-b-4 border-generali-red sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4 md:py-6 flex justify-between items-center">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="bg-generali-red text-white p-2 md:p-3 rounded-lg shadow-sm">
              <i className="fas fa-lion text-xl md:text-3xl"></i>
            </div>
            <div>
              <h1 className="text-lg md:text-2xl font-bold text-gray-900 leading-tight">GENERALI LECCE</h1>
              <p className="text-[10px] md:text-sm font-medium text-gray-500 tracking-wider">GIANLUCA SABELLI - CONSULENTI</p>
            </div>
          </div>
          <button onClick={handleReset} className="p-2 text-gray-400 hover:text-red-600 transition-colors">
            <i className="fas fa-trash-alt text-lg"></i>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex justify-center mb-8">
          <div className="bg-white p-1 rounded-xl shadow-sm border border-gray-200 inline-flex">
            <button onClick={() => setView('form')} className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${view === 'form' ? 'bg-generali-red text-white shadow-md' : 'text-gray-500'}`}>
              RACCOLTA DATI
            </button>
            <button onClick={() => setView('summary')} className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${view === 'summary' ? 'bg-generali-red text-white shadow-md' : 'text-gray-500'}`}>
              RIEPILOGO
            </button>
          </div>
        </div>

        {view === 'form' ? (
          <form className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden animate-fade-in">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
              <span className="text-xs font-bold text-gray-400 uppercase">Profilo Cliente</span>
              <div className="flex gap-4">
                <label className="flex items-center cursor-pointer">
                  <input type="radio" name="clientType" value="new" checked={data.clientType === 'new'} onChange={handleChange} className="w-4 h-4 text-generali-red" />
                  <span className="ml-2 text-sm font-medium text-gray-700">Nuovo Cliente</span>
                </label>
                <label className="flex items-center cursor-pointer">
                  <input type="radio" name="clientType" value="existing" checked={data.clientType === 'existing'} onChange={handleChange} className="w-4 h-4 text-generali-red" />
                  <span className="ml-2 text-sm font-medium text-gray-700">Già Cliente</span>
                </label>
              </div>
            </div>

            <div className="p-6 md:p-8 space-y-2">
              <section>
                <SectionTitle icon="fa-user" title="Anagrafica" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <input type="text" name="fullName" value={data.fullName} onChange={handleChange} placeholder="Nome e Cognome" className="w-full rounded-lg border-gray-300 border p-3 outline-none focus:ring-2 focus:ring-red-100" />
                  <input type="date" name="dob" value={data.dob} onChange={handleChange} className="w-full rounded-lg border-gray-300 border p-3 outline-none focus:ring-2 focus:ring-red-100" />
                </div>
              </section>

              <section>
                <SectionTitle icon="fa-users" title="Famiglia & Tutela" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Stato Civile</label>
                    <select name="maritalStatus" value={data.maritalStatus} onChange={handleChange} className="w-full rounded-lg border-gray-300 border p-3 bg-white">
                      <option value="coniugato">Coniugato/a</option>
                      <option value="convivente">Convivente</option>
                      <option value="single">Single</option>
                      <option value="divorziato">Divorziato/a</option>
                      <option value="vedovo">Vedovo/a</option>
                    </select>
                  </div>
                  {['coniugato', 'convivente'].includes(data.maritalStatus) && (
                    <>
                      <input type="number" inputMode="numeric" name="spouseAge" value={data.spouseAge} onChange={handleChange} placeholder="Età Coniuge" className="w-full rounded-lg border-gray-300 border p-3 mt-5" />
                      <input type="text" name="spouseJob" value={data.spouseJob} onChange={handleChange} placeholder="Lavoro Coniuge" className="w-full rounded-lg border-gray-300 border p-3 mt-5" />
                    </>
                  )}
                  <input type="number" inputMode="numeric" name="childrenCount" value={data.childrenCount} onChange={handleChange} placeholder="Numero Figli" className="w-full rounded-lg border-gray-300 border p-3 mt-5" />
                  <div className="md:col-span-2">
                    <input type="text" name="childrenAges" value={data.childrenAges} onChange={handleChange} placeholder="Età Figli (es: 4, 12)" className="w-full rounded-lg border-gray-300 border p-3 mt-5" />
                  </div>
                  <div className="md:col-span-3">
                    <input type="text" name="peopleToProtect" value={data.peopleToProtect} onChange={handleChange} placeholder="Altre persone da tutelare (es: genitori a carico)" className="w-full rounded-lg border-gray-300 border p-3 mt-1" />
                  </div>
                </div>
              </section>

              <section>
                <SectionTitle icon="fa-briefcase" title="Lavoro & Economia" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <select name="jobCategory" value={data.jobCategory} onChange={handleChange} className="w-full rounded-lg border-gray-300 border p-3 bg-white">
                    <option value="dipendente">Dipendente</option>
                    <option value="imprenditore">Imprenditore</option>
                    <option value="libero_prof">Libero Professionista</option>
                    <option value="medico">Medico/Sanitario</option>
                    <option value="pensionato">Pensionato</option>
                  </select>
                  <input type="text" name="jobDetail" value={data.jobDetail} onChange={handleChange} placeholder="Dettaglio Lavoro" className="w-full rounded-lg border-gray-300 border p-3" />
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Reddito Annuo (€)</label>
                    <input type="text" inputMode="numeric" name="annualIncome" value={formatEuro(data.annualIncome)} onChange={handleChange} className="w-full rounded-lg border-gray-300 border p-3 font-bold text-gray-700" placeholder="Es. 35.000" />
                  </div>
                  <div className="bg-green-50 rounded-lg p-2">
                    <label className="text-xs font-bold text-green-600 uppercase ml-1">Risparmio Annuo (€)</label>
                    <input type="text" inputMode="numeric" name="savingsCapacity" value={formatEuro(data.savingsCapacity)} onChange={handleChange} className="w-full rounded-lg border-green-200 border p-3 font-bold text-green-700 bg-white" placeholder="Es. 5.000" />
                  </div>
                </div>
              </section>

              <section>
                <SectionTitle icon="fa-landmark" title="Patrimonio & Debiti" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <select name="patrimonyType" value={data.patrimonyType} onChange={handleChange} className="w-full rounded-lg border-gray-300 border p-3 bg-white md:col-span-2">
                    <option value="none">Nessun Patrimonio</option>
                    <option value="liquidity">Liquidità</option>
                    <option value="house">Casa di Proprietà</option>
                    <option value="house_liquidity">Casa + Liquidità</option>
                  </select>
                  <input type="text" inputMode="numeric" name="debtResidual" value={formatEuro(data.debtResidual)} onChange={handleChange} placeholder="Debito Residuo (€)" className="w-full rounded-lg border-gray-300 border p-3" />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" inputMode="numeric" name="debtInstallment" value={formatEuro(data.debtInstallment)} onChange={handleChange} placeholder="Rata (€)" className="w-full rounded-lg border-gray-300 border p-3" />
                    <input type="number" inputMode="numeric" name="debtEndYear" value={data.debtEndYear} onChange={handleChange} placeholder="Anno Fine" className="w-full rounded-lg border-gray-300 border p-3" />
                  </div>
                </div>
              </section>

              <section>
                <SectionTitle icon="fa-shield-alt" title="Audit Tutele" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  {[
                    { key: 'hasLifePolicy', label: 'Polizza Vita (TCM)' },
                    { key: 'hasAccidentPolicy', label: 'Infortuni' },
                    { key: 'hasLTCPolicy', label: 'LTC' },
                    { key: 'hasHealthPolicy', label: 'Malattia' },
                    { key: 'hasHomePolicy', label: 'Casa' },
                    { key: 'hasProLiability', label: 'RC Professionale' }
                  ].map(item => (
                    <label key={item.key} className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${data[item.key as keyof FormData] ? 'bg-red-50 border-red-200 text-generali-red' : 'bg-gray-50 border-transparent text-gray-500'}`}>
                      <span className="text-sm font-semibold">{item.label}</span>
                      <input type="checkbox" name={item.key} checked={!!data[item.key as keyof FormData]} onChange={handleChange} className="w-5 h-5 accent-generali-red" />
                    </label>
                  ))}
                </div>
                <input type="text" inputMode="numeric" name="pensionFundAmount" value={formatEuro(data.pensionFundAmount)} onChange={handleChange} placeholder="Previdenza Integrativa (€/anno)" className="w-full rounded-lg border-gray-300 border p-3" />
              </section>

              <section>
                <SectionTitle icon="fa-bullseye" title="Obiettivi" />
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    { key: 'goalHouse', label: 'Casa' },
                    { key: 'goalCar', label: 'Auto' },
                    { key: 'goalUniversity', label: 'Università' },
                    { key: 'goalEmergency', label: 'Emergenza' },
                    { key: 'goalWedding', label: 'Progetti Figli' },
                    { key: 'goalPension', label: 'Pensione' }
                  ].map(item => (
                    <label key={item.key} className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer ${data[item.key as keyof FormData] ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-gray-50 border-transparent'}`}>
                      <input type="checkbox" name={item.key} checked={!!data[item.key as keyof FormData]} onChange={handleChange} className="accent-blue-600" />
                      <span className="text-xs font-bold uppercase">{item.label}</span>
                    </label>
                  ))}
                </div>
              </section>

              <div className="pt-6">
                <textarea name="notes" value={data.notes} onChange={handleChange} rows={4} className="w-full rounded-xl border-gray-300 border p-4 outline-none focus:ring-2 focus:ring-red-100" placeholder="Note e osservazioni..."></textarea>
                <button type="button" onClick={() => setView('summary')} className="w-full bg-generali-red text-white font-bold py-4 rounded-xl shadow-lg active:scale-[0.98] transition-all text-lg mt-4 uppercase">
                  Completa e Vai al Riepilogo
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="animate-fade-in space-y-6">
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-4">Riepilogo Cliente</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
                <div>
                  <p className="text-gray-400 text-xs uppercase font-bold">Nominativo</p>
                  <p className="text-xl font-bold">{data.fullName || '-'}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-3 rounded-lg text-center">
                    <p className="text-gray-400 text-[10px] uppercase font-bold">Reddito</p>
                    <p className="font-bold">€ {formatEuro(data.annualIncome)}</p>
                  </div>
                  <div className="bg-green-50 p-3 rounded-lg text-center">
                    <p className="text-green-600 text-[10px] uppercase font-bold">Risparmio</p>
                    <p className="font-bold text-green-700">€ {formatEuro(data.savingsCapacity)}</p>
                  </div>
                </div>
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                    <div>
                        <h4 className="font-bold text-generali-red text-xs uppercase mb-2">Situazione Familiare</h4>
                        <p>Stato Civile: <b>{data.maritalStatus}</b></p>
                        <p>Figli: <b>{data.childrenCount}</b> {data.childrenAges && `(${data.childrenAges})`}</p>
                    </div>
                    <div>
                        <h4 className="font-bold text-generali-red text-xs uppercase mb-2">Tutele Attive</h4>
                        <div className="flex flex-wrap gap-1">
                            {['hasLifePolicy', 'hasAccidentPolicy', 'hasLTCPolicy', 'hasHealthPolicy', 'hasHomePolicy', 'hasProLiability'].map(k => (
                                data[k as keyof FormData] && <span key={k} className="px-2 py-0.5 bg-red-100 text-generali-red text-[10px] font-bold rounded">SI</span>
                            ))}
                        </div>
                    </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button onClick={() => setView('form')} className="w-full bg-white border border-gray-300 text-gray-600 font-bold py-4 rounded-xl uppercase">Modifica Dati</button>
              <button onClick={handleExport} disabled={isExporting} className="w-full bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-2 uppercase">
                <i className={isExporting ? "fas fa-spinner fa-spin" : "fas fa-file-word"}></i>
                {isExporting ? "Generazione..." : "Scarica Modulo Word"}
              </button>
            </div>
          </div>
        )}
      </main>
      <footer className="text-center text-gray-400 text-[10px] py-8 uppercase tracking-widest">
        © {new Date().getFullYear()} Generali Italia - Lecce Mazzini - Gianluca Sabelli
      </footer>
    </div>
  );
};

export default App;