import { FormData } from '../types';

// Funzione per formattare i numeri con il punto come separatore delle migliaia
const formatEuro = (value: string | number) => {
    if (!value || isNaN(Number(value))) return '0';
    return Number(value).toLocaleString('it-IT');
};

export const exportToWord = async (data: FormData) => {
    const today = new Date().toLocaleDateString('it-IT');
    
    // Helper for table rows
    const row = (label: string, value: string | number) => `
        <tr>
            <td style="padding: 6px; border-bottom: 1px solid #eee; width: 40%; font-weight: bold; color: #444; font-size: 11pt;">${label}</td>
            <td style="padding: 6px; border-bottom: 1px solid #eee; color: #000; font-size: 11pt;">${value || '-'}</td>
        </tr>
    `;

    // Helper for boolean checks
    const check = (val: boolean) => val ? 'SI' : 'NO';

    const htmlContent = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
        <meta charset="utf-8">
        <title>Modulo Raccolta Dati - ${data.fullName}</title>
        <style>
            body { font-family: Arial, sans-serif; }
            .section-title { background-color: #f3f4f6; padding: 5px 10px; margin-top: 15px; border-left: 5px solid #C8102E; font-size: 12pt; font-weight: bold; color: #333; }
            .data-table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
            .notes-box { border: 1px solid #ccc; background-color: #fffffa; padding: 10px; font-style: italic; min-height: 100px; }
        </style>
    </head>
    <body>
        
        <table style="width: 100%; border-bottom: 3px solid #C8102E; margin-bottom: 20px; padding-bottom: 10px;">
            <tr>
                <td style="vertical-align: middle;">
                    <p style="margin: 0; color: #C8102E; font-size: 18pt; font-weight: bold;">GENERALI ITALIA - LECCE MAZZINI</p>
                    <p style="margin: 5px 0 0 0; color: #555; font-size: 10pt; font-weight: bold; text-transform: uppercase;">GIANLUCA SABELLI - CONSULENTI</p>
                    <p style="margin: 5px 0 0 0; font-size: 9pt; color: #888;">Data compilazione: ${today}</p>
                </td>
            </tr>
        </table>

        <h2 style="text-align:center; font-size: 16pt;">MODULO RACCOLTA DATI</h2>
        <p style="text-align:center; font-size: 11pt; color: #666;">Status: <strong>${data.clientType === 'new' ? 'NUOVO CLIENTE' : 'GIÀ CLIENTE'}</strong></p>

        <div class="section-title">1. ANAGRAFICA</div>
        <table class="data-table">
            ${row('Nominativo', data.fullName)}
            ${row('Data di Nascita', data.dob)}
        </table>

        <div class="section-title">2. SITUAZIONE FAMILIARE</div>
        <table class="data-table">
            ${row('Stato Civile', data.maritalStatus)}
            ${data.spouseJob ? row('Coniuge', `${data.spouseJob} (Età: ${data.spouseAge})`) : ''}
            ${row('Figli (Numero)', data.childrenCount)}
            ${row('Età Figli', data.childrenAges)}
            ${row('Persone da Tutelare', data.peopleToProtect)}
        </table>

        <div class="section-title">3. PROFESSIONE & ECONOMIA</div>
        <table class="data-table">
            ${row('Professione', data.jobCategory)}
            ${row('Dettaglio', data.jobDetail)}
            ${row('Anno Inizio', data.startWorkYear)}
            ${row('Reddito Lordo Annuo', '€ ' + formatEuro(data.annualIncome))}
            ${row('Capacità Risparmio', '€ ' + formatEuro(data.savingsCapacity))}
        </table>

        <div class="section-title">4. PATRIMONIO & DEBITI</div>
        <table class="data-table">
            ${row('Tipologia Patrimonio', data.patrimonyType)}
            ${row('Debito Residuo', '€ ' + formatEuro(data.debtResidual))}
            ${data.debtResidual ? row('Rata Mensile', '€ ' + formatEuro(data.debtInstallment)) : ''}
            ${data.debtResidual ? row('Anno Scadenza', data.debtEndYear) : ''}
        </table>

        <div class="section-title">5. TUTELE GIÀ ATTIVE</div>
        <table class="data-table">
            ${row('Polizza Vita (TCM)', check(data.hasLifePolicy))}
            ${row('Infortuni', check(data.hasAccidentPolicy))}
            ${row('LTC / Sanitaria', check(data.hasLTCPolicy || data.hasHealthPolicy))}
            ${row('Casa', check(data.hasHomePolicy))}
            ${row('Previdenza Integrativa', '€ ' + formatEuro(data.pensionFundAmount) + ' /anno')}
        </table>

         <div class="section-title">6. OBIETTIVI DICHIARATI</div>
         <p style="font-size: 11pt;">
            ${data.goalHouse ? '• Acquisto Casa<br>' : ''}
            ${data.goalCar ? '• Acquisto Auto<br>' : ''}
            ${data.goalUniversity ? '• Università Figli<br>' : ''}
            ${data.goalEmergency ? '• Fondo Emergenza<br>' : ''}
            ${data.goalPension ? '• Integrazione Pensione<br>' : ''}
         </p>

        <div class="section-title">NOTE E OSSERVAZIONI</div>
        <div class="notes-box">
            ${data.notes ? data.notes.replace(/\n/g, '<br>') : 'Nessuna nota aggiuntiva.'}
        </div>

        <br><br>
        <div style="font-size: 9pt; text-align: center; color: #999; border-top: 1px solid #eee; padding-top: 10px;">
            Generato con Planner Generali Lecce Mazzini
        </div>
    </body>
    </html>
    `;

    const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Modulo_${data.fullName || 'Cliente'}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};