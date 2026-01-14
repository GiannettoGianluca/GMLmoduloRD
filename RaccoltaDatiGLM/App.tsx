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
    if(confirm("Sei sicuro di voler cancellare tutti i dati presenti?")) {
      setData(initialFormData);
      setView('form');
      window.scrollTo(0, 0);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportToWord(data);
    } catch (error) {
      console.error("Export failed", error);
      alert("Errore durante l'export. Se sei su iPad, controlla i download o prova a ripremere.");
    } finally {
      setIsExporting(false);
    }
  };

  const SectionTitle = ({ icon, title }: { icon: string, title: string }) => (
    <div className="flex items-center gap-3 mb-5 border-b pb-3 border-gray-100 mt-10 first:mt-4">
      <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center">
        <i className={`fas ${icon} text-generali-red text-sm`}></i>
      </div>
      <h3 className="text-md font-bold text-gray-800 uppercase tracking-tight">{title}</h3>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-16 scroll-container">
      <header className="bg-white shadow-sm border-b-4 border-generali-red sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 md:py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <i className="fas fa-lion text-generali-red text-2xl md:text-3xl"></i>
            <div>
              <h1 className="text-md md:text-xl font-bold text-gray-900 leading-tight uppercase tracking-tighter">Generali Lecce Mazzini</h1>
              <p className="text-[9px] md:text-xs font-bold text-gray-400 uppercase tracking-widest">Gianluca Sabelli - Consulenti</p>
            </div>
          </div>
          <button onClick={handleReset} className="w-10 h-10 flex items-center justify-center text-gray-300 hover:text-red-600 transition-colors">
            <i className="fas fa-trash-alt"></i>
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 md:py-10">
        <div className="flex justify-center mb-10">
          <div className="bg-gray-200/50 p-1 rounded-2xl inline-flex backdrop-blur-sm">
            <button onClick={() => setView('form')} className={`px-8 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${view === 'form' ? 'bg-white shadow-md text-generali-red' : 'text-gray-500'}`}>
              Modulo
            </button>
            <button onClick={() => setView('summary')} className={`px-8 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${view === 'summary' ? 'bg-white shadow-md text-generali-red' : 'text-gray-500'}`}>
              Riepilogo
            </button>
          </div>
        </div>

        {view === 'form' ? (
          <form className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-gray-100 overflow-hidden animate-fade-in">
            <div className="bg-slate-50 px-8 py-4 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Stato Pratica</span>
              <div className="flex gap-6">
                <label className="flex items-center cursor-pointer group">
                  <input type="radio" name="clientType" value="new" checked={data.clientType === 'new'} onChange={handleChange} className="w-4 h-4 text-generali-red focus:ring-red-500" />
                  <span className="ml-2 text-xs font-bold text-gray-600 group-hover:text-generali-red transition-colors">NUOVO CLIENTE</span>
                </label>
                <label className="flex items-center cursor-pointer group">
                  <input type="radio" name="clientType" value="existing" checked={data.clientType === 'existing'} onChange={handleChange} className="w-4 h-4 text-generali-red focus:ring-red-500" />
                  <span className="ml-2 text-xs font-bold text-gray-600 group-hover:text-generali-red transition-colors">GIÀ CLIENTE</span>
                </label>
              </div>
            </div>

            <div className="p-6 md:p-10 space-y-2">
              <section>
                <SectionTitle icon="fa-user" title="Anagrafica Base" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Nome Completo</label>
                    <input type="text" name="fullName" value={data.fullName} onChange={handleChange} placeholder="Mario Rossi" className="w-full rounded-xl border-gray-200 border p-4 outline-none focus:border-generali-red focus:ring-4 focus:ring-red-50 transition-all" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Data di Nascita</label>
                    <input type="date" name="dob" value={data.dob} onChange={handleChange} className="w-full rounded-xl border-gray-200 border p-4 outline-none focus:border-generali-red focus:ring-4 focus:ring-red-50 transition-all" />
                  </div>
                </div>
              </section>

              <section>
                <SectionTitle icon="fa-users" title="Nucleo Familiare" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Stato Civile</label>
                    <select name="maritalStatus" value={data.maritalStatus} onChange={handleChange} className="w-full rounded-xl border-gray-200 border p-4 bg-white outline-none focus:border-generali-red transition-all">
                      <option value="coniugato">Coniugato/a</option>
                      <option value="convivente">Convivente</option>
                      <option value="single">Single</option>
                      <option value="divorziato">Divorziato/a</option>
                      <option value="vedovo">Vedovo/a</option>
                    </select>
                  </div>
                  
                  {['coniugato', 'convivente'].includes(data.maritalStatus) && (
                    <>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Età Coniuge</label>
                        <input type="number" inputMode="numeric" name="spouseAge" value={data.spouseAge} onChange={handleChange} placeholder="Es. 40" className="w-full rounded-xl border-gray-200 border p-4 outline-none focus:border-generali-red transition-all" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Lavoro Coniuge</label>
                        <input type="text" name="spouseJob" value={data.spouseJob} onChange={handleChange} placeholder="Es. Impiegata" className="w-full rounded-xl border-gray-200 border p-4 outline-none focus:border-generali-red transition-all" />
                      </div>
                    </>
                  )}
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">N° Figli</label>
                    <input type="number" inputMode="numeric" name="childrenCount" value={data.childrenCount} onChange={handleChange} className="w-full rounded-xl border-gray-200 border p-4 outline-none focus:border-generali-red transition-all" />
                  </div>
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Età Figli</label>
                    <input type="text" name="childrenAges" value={data.childrenAges} onChange={handleChange} placeholder="Es. 5, 8 (separati da virgola)" className="w-full rounded-xl border-gray-200 border p-4 outline-none focus:border-generali-red transition-all" />
                  </div>
                  <div className="md:col-span-3 space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Altre persone da tutelare</label>
                    <input type="text" name="peopleToProtect" value={data.peopleToProtect} onChange={handleChange} placeholder="Es. Genitori anziani a carico" className="w-full rounded-xl border-gray-200 border p-4 outline-none focus:border-generali-red transition-all" />
                  </div>
                </div>
              </section>

              <section>
                <SectionTitle icon="fa-briefcase" title="Lavoro & Reddito" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Categoria Professionale</label>
                    <select name="jobCategory" value={data.jobCategory} onChange={handleChange} className="w-full rounded-xl border-gray-200 border p-4 bg-white outline-none focus:border-generali-red transition-all">
                      <option value="dipendente">Dipendente Privato</option>
                      <option value="pubblico">Dipendente Pubblico</option>
                      <option value="imprenditore">Imprenditore</option>
                      <option value="libero_prof">Libero Professionista</option>
                      <option value="medico">Medico / Area Sanitaria</option>
                      <option value="pensionato">Pensionato</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Dettaglio Lavoro</label>
                    <input type="text" name="jobDetail" value={data.jobDetail} onChange={handleChange} placeholder="Es. Architetto, Operaio..." className="w-full rounded-xl border-gray-200 border p-4 outline-none focus:border-generali-red transition-all" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Reddito Annuo Lordo (€)</label>
                    <input type="text" inputMode="numeric" name="annualIncome" value={formatEuro(data.annualIncome)} onChange={handleChange} className="w-full rounded-xl border-gray-200 border p-4 font-bold text-gray-700 bg-gray-50/50" placeholder="0" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-green-600 ml-1 uppercase">Capacità Risparmio (€ / anno)</label>
                    <input type="text" inputMode="numeric" name="savingsCapacity" value={formatEuro(data.savingsCapacity)} onChange={handleChange} className="w-full rounded-xl border-green-200 border p-4 font-bold text-green-700 bg-green-50/30" placeholder="0" />
                  </div>
                </div>
              </section>

              <section>
                <SectionTitle icon="fa-landmark" title="Patrimonio & Debiti" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Composizione Patrimonio</label>
                    <select name="patrimonyType" value={data.patrimonyType} onChange={handleChange} className="w-full rounded-xl border-gray-200 border p-4 bg-white outline-none focus:border-generali-red transition-all">
                      <option value="none">Nessun patrimonio rilevante</option>
                      <option value="liquidity">Prevalentemente Liquidità</option>
                      <option value="house">Prima Casa di proprietà</option>
                      <option value="real_estate">Investimenti Immobiliari</option>
                      <option value="mix">Mix Liquidità / Immobili</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Mutuo / Debito Residuo (€)</label>
                    <input type="text" inputMode="numeric" name="debtResidual" value={formatEuro(data.debtResidual)} onChange={handleChange} placeholder="0" className="w-full rounded-xl border-gray-200 border p-4 outline-none focus:border-generali-red transition-all" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Rata Mensile</label>
                      <input type="text" inputMode="numeric" name="debtInstallment" value={formatEuro(data.debtInstallment)} onChange={handleChange} placeholder="0" className="w-full rounded-xl border-gray-200 border p-4 outline-none focus:border-generali-red transition-all" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Anno Fine</label>
                      <input type="number" inputMode="numeric" name="debtEndYear" value={data.debtEndYear} onChange={handleChange} placeholder="Es. 2035" className="w-full rounded-xl border-gray-200 border p-4 outline-none focus:border-generali-red transition-all" />
                    </div>
                  </div>
                </div>
              </section>

              <section>
                <SectionTitle icon="fa-shield-heart" title="Audit Tutele Già Attive" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                  {[
                    { key: 'hasLifePolicy', label: 'Vita (TCM)', desc: 'Capitale per decesso' },
                    { key: 'hasAccidentPolicy', label: 'Infortuni', desc: 'Invalidità permanente' },
                    { key: 'hasLTCPolicy', label: 'LTC', desc: 'Non Autosufficienza' },
                    { key: 'hasHealthPolicy', label: 'Malattia', desc: 'Rimborso spese mediche' },
                    { key: 'hasHomePolicy', label: 'Casa', desc: 'Incendio / RC' },
                    { key: 'hasProLiability', label: 'RC Professionale', desc: 'Colpa grave / altro' }
                  ].map(item => (
                    <label key={item.key} className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${data[item.key as keyof FormData] ? 'bg-red-50 border-red-200 shadow-inner' : 'bg-gray-50 border-transparent hover:border-gray-200'}`}>
                      <div>
                        <p className={`text-sm font-bold ${data[item.key as keyof FormData] ? 'text-generali-red' : 'text-gray-700'}`}>{item.label}</p>
                        <p className="text-[9px] text-gray-400 uppercase font-medium">{item.desc}</p>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${data[item.key as keyof FormData] ? 'bg-generali-red border-generali-red text-white' : 'border-gray-300'}`}>
                        {data[item.key as keyof FormData] && <i className="fas fa-check text-[10px]"></i>}
                      </div>
                      <input type="checkbox" name={item.key} checked={!!data[item.key as keyof FormData]} onChange={handleChange} className="hidden" />
                    </label>
                  ))}
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Fondo Pensione Integrativo (€ / anno)</label>
                  <input type="text" inputMode="numeric" name="pensionFundAmount" value={formatEuro(data.pensionFundAmount)} onChange={handleChange} placeholder="Versamento annuo attuale" className="w-full rounded-xl border-gray-200 border p-4 outline-none focus:border-generali-red transition-all" />
                </div>
              </section>

              <section>
                <SectionTitle icon="fa-bullseye" title="Obiettivi Prioritari" />
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    { key: 'goalHouse', label: 'Acquisto Casa', icon: 'fa-home' },
                    { key: 'goalCar', label: 'Cambio Auto', icon: 'fa-car' },
                    { key: 'goalUniversity', label: 'Università Figli', icon: 'fa-university' },
                    { key: 'goalEmergency', label: 'Fondo Scorta', icon: 'fa-piggy-bank' },
                    { key: 'goalWedding', label: 'Progetti Figli', icon: 'fa-gift' },
                    { key: 'goalPension', label: 'Integrazione Pensione', icon: 'fa-umbrella' }
                  ].map(item => (
                    <label key={item.key} className={`flex flex-col items-center gap-2 p-4 rounded-2xl border cursor-pointer transition-all ${data[item.key as keyof FormData] ? 'bg-blue-50 border-blue-200 text-blue-700 ring-2 ring-blue-100' : 'bg-gray-50 border-transparent hover:bg-gray-100'}`}>
                      <i className={`fas ${item.icon} ${data[item.key as keyof FormData] ? 'text-blue-600' : 'text-gray-300'} text-lg`}></i>
                      <span className="text-[9px] font-black uppercase text-center leading-tight">{item.label}</span>
                      <input type="checkbox" name={item.key} checked={!!data[item.key as keyof FormData]} onChange={handleChange} className="hidden" />
                    </label>
                  ))}
                </div>
              </section>

              <div className="pt-10 space-y-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Note e Considerazioni del Consulente</label>
                  <textarea name="notes" value={data.notes} onChange={handleChange} rows={5} className="w-full rounded-2xl border-gray-200 border p-5 outline-none focus:ring-4 focus:ring-red-50 transition-all text-sm" placeholder="Annota qui bisogni specifici emersi durante l'intervista..."></textarea>
                </div>
                
                <button type="button" onClick={() => { setView('summary'); window.scrollTo(0, 0); }} className="w-full bg-generali-red text-white font-black py-5 rounded-2xl shadow-xl shadow-red-200 hover:bg-generali-dark active:scale-[0.98] transition-all text-sm uppercase tracking-widest">
                  Verifica Riepilogo Completo
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="animate-fade-in space-y-6">
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 md:p-12">
              <div className="flex flex-col md:flex-row justify-between items-start border-b border-gray-100 pb-8 mb-8 gap-6">
                <div>
                  <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">{data.fullName || 'Nuovo Cliente'}</h2>
                  <p className="text-sm font-bold text-generali-red uppercase tracking-widest mt-1">Status: {data.clientType === 'new' ? 'Nuovo' : 'Esistente'}</p>
                </div>
                <div className="flex gap-4">
                  <div className="bg-slate-50 px-6 py-4 rounded-2xl border border-gray-100 text-center min-w-[140px]">
                    <p className="text-[9px] text-gray-400 uppercase font-black tracking-widest mb-1">Reddito Lordo</p>
                    <p className="text-xl font-black text-gray-800">€ {formatEuro(data.annualIncome)}</p>
                  </div>
                  <div className="bg-green-50 px-6 py-4 rounded-2xl border border-green-100 text-center min-w-[140px]">
                    <p className="text-[9px] text-green-600 uppercase font-black tracking-widest mb-1">Risparmio</p>
                    <p className="text-xl font-black text-green-700">€ {formatEuro(data.savingsCapacity)}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-6">
                  <div>
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-50 pb-2">Dati Nucleo</h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex justify-between"><span>Stato Civile:</span> <span className="font-bold capitalize">{data.maritalStatus}</span></li>
                      <li className="flex justify-between"><span>Figli a carico:</span> <span className="font-bold">{data.childrenCount} {data.childrenAges && `(${data.childrenAges})`}</span></li>
                      <li className="flex justify-between"><span>Professione:</span> <span className="font-bold capitalize">{data.jobCategory}</span></li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-50 pb-2">Patrimonio</h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex justify-between"><span>Composizione:</span> <span className="font-bold capitalize">{data.patrimonyType}</span></li>
                      <li className="flex justify-between"><span>Debito Residuo:</span> <span className="font-bold">€ {formatEuro(data.debtResidual)}</span></li>
                    </ul>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-50 pb-2">Audit Assicurativo</h4>
                    <div className="flex flex-wrap gap-2">
                        {[
                          {k: 'hasLifePolicy', l: 'Vita'},
                          {k: 'hasAccidentPolicy', l: 'Infortuni'},
                          {k: 'hasLTCPolicy', l: 'LTC'},
                          {k: 'hasHealthPolicy', l: 'Malattia'},
                          {k: 'hasHomePolicy', l: 'Casa'},
                          {k: 'hasProLiability', l: 'Professional'}
                        ].map(item => (
                          data[item.k as keyof FormData] ? (
                            <span key={item.k} className="px-3 py-1 bg-red-50 text-generali-red text-[10px] font-black rounded-lg border border-red-100">
                              <i className="fas fa-check mr-1"></i> {item.l}
                            </span>
                          ) : (
                            <span key={item.k} className="px-3 py-1 bg-gray-50 text-gray-300 text-[10px] font-black rounded-lg border border-gray-100">
                              {item.l}
                            </span>
                          )
                        ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-50 pb-2">Priorità Rilevate</h4>
                    <div className="flex flex-wrap gap-2">
                        {[
                          {k: 'goalHouse', l: 'Casa'},
                          {k: 'goalCar', l: 'Auto'},
                          {k: 'goalUniversity', l: 'Università'},
                          {k: 'goalEmergency', l: 'Scorta'},
                          {k: 'goalWedding', l: 'Figli'},
                          {k: 'goalPension', l: 'Pensione'}
                        ].map(item => (
                          data[item.k as keyof FormData] && (
                            <span key={item.k} className="px-3 py-1 bg-blue-50 text-blue-700 text-[10px] font-black rounded-lg border border-blue-100 uppercase">
                              {item.l}
                            </span>
                          )
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button onClick={() => { setView('form'); window.scrollTo(0, 0); }} className="w-full bg-white border-2 border-gray-200 text-gray-600 font-black py-5 rounded-2xl uppercase tracking-widest text-xs hover:bg-gray-50 transition-all">
                <i className="fas fa-edit mr-2"></i> Modifica Dati
              </button>
              <button onClick={handleExport} disabled={isExporting} className="w-full bg-blue-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-blue-200 flex items-center justify-center gap-3 uppercase tracking-widest text-xs hover:bg-blue-800 transition-all">
                <i className={isExporting ? "fas fa-spinner fa-spin" : "fas fa-file-word text-lg"}></i>
                {isExporting ? "Generazione file..." : "Scarica Modulo .DOC"}
              </button>
            </div>
          </div>
        )}
      </main>
      <footer className="text-center py-10">
        <p className="text-[9px] font-black text-gray-300 uppercase tracking-[0.3em]">
          Strumento ad uso interno © {new Date().getFullYear()} Generali Italia - Lecce Mazzini
        </p>
      </footer>
    </div>
  );
};

export default App;