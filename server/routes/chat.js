import express from 'express';
import Appointment from '../models/Appointment.js';
import Report from '../models/Report.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// ── Scripted questions MediBot asks in order ──
const QUESTIONS = [
  'Can you describe your main symptom in a bit more detail? Where exactly do you feel it?',
  'How long have you been experiencing this? When did it start?',
  'On a scale of 1 to 10, how would you rate the severity right now?',
  'Does anything make it worse — like movement, eating, stress, or time of day?',
  'Does anything give you relief — like rest, a particular position, or medication?',
  'Have you noticed any other symptoms alongside this — like fever, nausea, fatigue, or headache?',
  'Do you have any existing medical conditions or allergies, and are you currently taking any medicines?',
];

// ── Build a structured report from patient answers ──
function buildReport(patientAnswers) {
  const fullText = patientAnswers.join(' ').toLowerCase();

  // Severity detection
  let severity = 'mild';
  const sevNum = fullText.match(/\b([6-9]|10)\s*(out of|\/)\s*10\b/);
  if (sevNum || fullText.includes('severe') || fullText.includes('unbearable')) severity = 'severe';
  else if (fullText.match(/\b[4-5]\b/) || fullText.includes('moderate')) severity = 'moderate';

  // Urgency detection
  const urgencyLevel = severity === 'severe' ? 'high' : severity === 'moderate' ? 'medium' : 'low';

  // Conditions based on keywords
  const conditionMap = [
    { words: ['head', 'migrain', 'headache'], condition: 'Tension Headache / Migraine' },
    { words: ['chest', 'heart', 'palpitat'], condition: 'Cardiac evaluation recommended' },
    { words: ['stomach', 'abdomen', 'nausea', 'vomit', 'digest'], condition: 'Gastritis / Indigestion' },
    { words: ['fever', 'chill', 'cold', 'flu', 'throat'], condition: 'Viral / Upper Respiratory Infection' },
    { words: ['back', 'spine', 'posture'], condition: 'Musculoskeletal Back Pain' },
    { words: ['joint', 'knee', 'shoulder', 'muscle', 'ache'], condition: 'Musculoskeletal Disorder' },
    { words: ['skin', 'rash', 'itch', 'eczema', 'allerg'], condition: 'Dermatological Condition' },
    { words: ['anxiety', 'stress', 'sleep', 'depress', 'mood'], condition: 'Anxiety / Stress-related Disorder' },
    { words: ['eye', 'vision', 'blur'], condition: 'Ophthalmological Issue' },
    { words: ['breath', 'cough', 'asthma', 'lung'], condition: 'Respiratory Condition' },
  ];

  const possibleConditions = conditionMap
    .filter(c => c.words.some(w => fullText.includes(w)))
    .map(c => c.condition)
    .slice(0, 3);

  if (possibleConditions.length === 0) possibleConditions.push('General Medical Evaluation Needed');

  // Suggest common supportive medicines
  const suggestedMedicines = [
    { name: 'Paracetamol 500mg', dosage: '1 tablet, twice daily', duration: '3-5 days', type: 'Tablet' },
    { name: 'ORS Sachet', dosage: '1 sachet in 1L water, as needed', duration: '2-3 days', type: 'Sachet' },
    { name: 'Vitamin C 500mg', dosage: '1 tablet, once daily', duration: '7 days', type: 'Tablet' },
  ];

  return {
    symptomsSummary: patientAnswers[0] || 'Patient described general discomfort',
    duration: patientAnswers[1] || 'Not specified',
    severity,
    possibleConditions,
    urgencyLevel,
    suggestedMedicines,
  };
}

// Helper: extract text from either {text} or {parts:[{text}]} format
function extractText(msg) {
  if (typeof msg.text === 'string') return msg.text;
  if (Array.isArray(msg.parts) && msg.parts[0]?.text) return msg.parts[0].text;
  return '';
}

// Try to call Gemini, return null on failure
async function tryGemini(messages, patientName, questionCount, appointmentId) {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes('YOUR_')) return null;
  try {
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const historyMsgs = messages.slice(0, -1).filter((_, i) => i > 0);
    const lastUserText = extractText(messages[messages.length - 1]);

    const SYSTEM_PROMPT = `You are MediBot, a medical pre-consultation AI. Ask ONE focused question at a time about the patient's symptoms. After 6-8 exchanges when you have enough info, say the session is complete, generate a JSON report in <REPORT>...</REPORT> tags with this format:
{"symptomsSummary":"...","duration":"...","severity":"mild|moderate|severe","possibleConditions":["..."],"urgencyLevel":"low|medium|high","suggestedMedicines":[{"name":"...","dosage":"...","duration":"...","type":"Tablet|Syrup"}]}
Then end with SESSION_COMPLETE`;

    const chat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: `${SYSTEM_PROMPT}\nPatient: ${patientName}` }] },
        { role: 'model', parts: [{ text: 'Understood. I will conduct the medical pre-consultation.' }] },
        ...historyMsgs.map(m => ({
          role: m.role === 'model' ? 'model' : 'user',
          parts: [{ text: extractText(m) }],
        })).filter(m => m.parts[0].text),
      ],
    });

    const result = await chat.sendMessage(lastUserText);
    return result.response.text();
  } catch (err) {
    console.log('Gemini unavailable, using scripted fallback:', err.message.slice(0, 80));
    return null;
  }
}

router.post('/message', authenticateToken, requireRole('patient'), async (req, res) => {
  try {
    const { appointmentId, messages, questionCount, patientName } = req.body;

    // Try real Gemini first
    const geminiReply = await tryGemini(messages, patientName, questionCount, appointmentId);

    if (geminiReply) {
      // ── REAL AI PATH ──
      let sessionEnded = geminiReply.includes('SESSION_COMPLETE') || questionCount >= 8;

      if (sessionEnded) {
        const reportMatch = geminiReply.match(/<REPORT>([\s\S]*?)<\/REPORT>/);
        if (reportMatch) {
          try {
            const reportData = JSON.parse(reportMatch[1].trim());
            const appointment = await Appointment.findById(appointmentId);
            if (appointment) {
              await Report.findOneAndUpdate(
                { appointment: appointmentId },
                {
                  appointment: appointmentId,
                  patient: appointment.patient,
                  doctor: appointment.doctor,
                  ...reportData,
                  conversationHistory: messages.map(m => ({ role: m.role, text: extractText(m) })),
                },
                { upsert: true, new: true }
              );
              await Appointment.findByIdAndUpdate(appointmentId, { status: 'report_submitted' });
            }
          } catch (e) { console.error('Report parse error:', e.message); }
        }
      }

      const cleanReply = geminiReply.replace(/<REPORT>[\s\S]*?<\/REPORT>/g, '').replace('SESSION_COMPLETE', '').trim();
      return res.json({ reply: cleanReply, sessionEnded });
    }

    // ── SCRIPTED FALLBACK PATH ──
    // Collect all patient answers so far (user messages after the first bot message)
    const userMessages = messages.filter(m => {
      const role = m.role;
      return role === 'user';
    });

    const currentQuestion = questionCount - 1; // 0-indexed

    // Still have questions to ask?
    if (currentQuestion < QUESTIONS.length) {
      const nextQ = QUESTIONS[currentQuestion];
      return res.json({ reply: nextQ, sessionEnded: false });
    }

    // All questions answered → build and save report
    const patientAnswers = userMessages.map(m => extractText(m));
    const reportData = buildReport(patientAnswers);

    const appointment = await Appointment.findById(appointmentId);
    if (appointment) {
      await Report.findOneAndUpdate(
        { appointment: appointmentId },
        {
          appointment: appointmentId,
          patient: appointment.patient,
          doctor: appointment.doctor,
          ...reportData,
          conversationHistory: messages.map(m => ({ role: m.role, text: extractText(m) })),
        },
        { upsert: true, new: true }
      );
      await Appointment.findByIdAndUpdate(appointmentId, { status: 'report_submitted' });
    }

    const closeMessage = `Thank you for sharing all of that information, ${patientName?.split(' ')[0] || 'there'}. I have everything I need to prepare your pre-consultation report.\n\n✅ Your symptom report has been sent to your doctor. They will review it and prepare your prescription shortly.\n\nYou can track your appointment status from your dashboard.`;

    return res.json({ reply: closeMessage, sessionEnded: true });

  } catch (err) {
    console.error('Chat error:', err.message);
    res.status(500).json({ message: 'Chat service error. Please try again.' });
  }
});

export default router;
