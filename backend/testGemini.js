// Run from backend with "node testGemini.js". Only synthetic data is sent.
import 'dotenv/config';
import { simplifyMedicalText, chatAboutPrescription } from './services/aiService.js';

const providers = ['GEMINI_API_KEY', 'GROQ_API_KEY'];
const configured = providers.filter((key) => process.env[key]?.trim());
if (!configured.length) {
  console.error('Live check skipped. Set GEMINI_API_KEY or GROQ_API_KEY in backend/.env.');
  process.exitCode = 1;
}

for (const key of configured) {
  const other = providers.find((name) => name !== key);
  const backup = process.env[other];
  delete process.env[other];
  try {
    const extractedText =
      'Synthetic test document from Example Clinic. Reference CT3842. No medicines listed.';
    const analysis = await simplifyMedicalText(extractedText);
    const answer = await chatAboutPrescription({ extractedText }, 'What is the document reference?');
    const parsed = analysis?.medicines.length === 0 && /Example Clinic/i.test(analysis.hospitalName);
    const replied = /CT3842/i.test(answer || '');
    console.log(
      key.split('_')[0],
      'analysis',
      parsed ? 'passed' : 'failed',
      'chat',
      replied ? 'passed' : 'failed'
    );
    if (!parsed || !replied) process.exitCode = 1;
  } finally {
    if (backup !== undefined) process.env[other] = backup;
  }
}
