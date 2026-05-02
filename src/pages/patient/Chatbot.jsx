import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const WELCOME_MSG = {
  role: 'model',
  text: "Hello! I'm MediBot, your AI medical assistant 🤖\n\nI'll ask you a few questions about your symptoms to help prepare a report for your doctor. This usually takes about 5–8 minutes.\n\nLet's begin — **What is the main health issue or symptom you're experiencing today?**",
};

export default function Chatbot() {
  const { appointmentId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);
  const [appointment, setAppointment] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { fetchAppointment(); }, [appointmentId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const fetchAppointment = async () => {
    try {
      const { data } = await api.get(`/appointments/${appointmentId}`);
      setAppointment(data.appointment);
      if (data.appointment?.status === 'report_submitted') {
        setSessionEnded(true);
        setMessages([
          WELCOME_MSG,
          { role: 'model', text: '✅ Your symptom report has already been submitted to your doctor. You will be notified once the prescription is ready.' },
        ]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading || sessionEnded) return;

    const userMsg = { role: 'user', text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);
    setQuestionCount(prev => prev + 1);

    try {
      const { data } = await api.post('/chat/message', {
        appointmentId,
        patientName: user.name,
        messages: newMessages.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
        questionCount: questionCount + 1,
      });

      setMessages(prev => [...prev, { role: 'model', text: data.reply }]);
      if (data.sessionEnded) setSessionEnded(true);

    } catch {
      setMessages(prev => [...prev, {
        role: 'model',
        text: '⚠️ Connection error. Please check your network and try again.',
      }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };


  const formatText = (text) => {
    return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>');
  };

  return (
    <div style={{
      height: 'calc(100vh - 64px)',
      display: 'flex', flexDirection: 'column',
      maxWidth: '800px', margin: '0 auto',
      padding: '0 16px',
    }}>

      {/* Header */}
      <div style={{
        padding: '20px 0 16px',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', alignItems: 'center', gap: '14px',
      }}>
        <div style={{
          width: '48px', height: '48px', borderRadius: '14px',
          background: 'linear-gradient(135deg, #00D4AA, #00A882)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '22px',
          boxShadow: '0 0 20px rgba(0,212,170,0.4)',
          flexShrink: 0,
          animation: loading ? 'pulseGlow 1.5s ease-in-out infinite' : 'none',
        }}>🤖</div>
        <div>
          <h2 style={{ fontWeight: '800', fontSize: '18px', marginBottom: '2px' }}>MediBot — AI Pre-Consultation</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
            Appointment with Dr. {appointment?.doctor?.name || '...'} · {appointment?.timeSlot || ''} · {appointment?.date ? new Date(appointment.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : ''}
          </p>
        </div>

        {/* Progress */}
        <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '4px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Progress {Math.min(questionCount, 8)}/8
          </div>
          <div style={{ width: '120px', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${Math.min((questionCount / 8) * 100, 100)}%`,
              background: 'linear-gradient(90deg, #00D4AA, #00A882)',
              borderRadius: '3px',
              transition: 'width 0.4s ease',
            }} />
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1, overflowY: 'auto',
        padding: '24px 0',
        display: 'flex', flexDirection: 'column', gap: '16px',
      }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            {msg.role === 'model' && (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', maxWidth: '80%' }}>
                <div style={{
                  width: '28px', height: '28px', borderRadius: '8px', flexShrink: 0,
                  background: 'linear-gradient(135deg, #00D4AA, #00A882)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px',
                  marginBottom: '2px',
                }}>🤖</div>
                <div
                  className="chat-bubble-bot"
                  dangerouslySetInnerHTML={{ __html: formatText(msg.text) }}
                />
              </div>
            )}
            {msg.role === 'user' && (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', maxWidth: '75%' }}>
                <div className="chat-bubble-user">
                  {msg.text}
                </div>
                <div style={{
                  width: '28px', height: '28px', borderRadius: '8px', flexShrink: 0,
                  background: 'linear-gradient(135deg, #64B5F6, #42A5F5)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', color: '#fff',
                  marginBottom: '2px',
                }}>{user?.name?.[0]?.toUpperCase()}</div>
              </div>
            )}
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '8px', flexShrink: 0,
              background: 'linear-gradient(135deg, #00D4AA, #00A882)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px',
            }}>🤖</div>
            <div className="chat-bubble-bot" style={{ padding: '14px 20px' }}>
              <div className="typing-dots">
                <span /><span /><span />
              </div>
            </div>
          </div>
        )}

        {/* Session Ended Banner */}
        {sessionEnded && (
          <div style={{
            margin: '16px auto',
            background: 'rgba(0,212,170,0.08)',
            border: '1px solid rgba(0,212,170,0.3)',
            borderRadius: '16px', padding: '24px 32px', textAlign: 'center', maxWidth: '500px',
          }}>
            <div style={{ fontSize: '36px', marginBottom: '12px' }}>✅</div>
            <h3 style={{ fontWeight: '800', marginBottom: '8px', color: '#00D4AA' }}>Consultation Complete!</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>
              Your symptom report has been submitted to your doctor. You'll receive a notification once the prescription is ready.
            </p>
            <button className="btn-primary" onClick={() => navigate('/patient/dashboard')} style={{ padding: '12px 28px' }}>
              Go to Dashboard →
            </button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      {!sessionEnded && (
        <div style={{
          padding: '16px 0 20px',
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}>
          <div style={{
            display: 'flex', gap: '12px', alignItems: 'flex-end',
            background: 'rgba(255,255,255,0.04)',
            border: '1.5px solid rgba(255,255,255,0.1)',
            borderRadius: '16px', padding: '12px 16px',
            transition: 'border-color 0.2s',
          }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe your symptoms in detail..."
              disabled={loading || sessionEnded}
              rows={1}
              style={{
                flex: 1, background: 'none', border: 'none', outline: 'none',
                color: 'var(--text-primary)', fontSize: '15px',
                fontFamily: 'Outfit, sans-serif', resize: 'none',
                lineHeight: '1.5', overflowY: 'hidden',
                maxHeight: '120px',
              }}
              onInput={e => {
                e.target.style.height = 'auto';
                e.target.style.height = e.target.scrollHeight + 'px';
              }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              style={{
                width: '40px', height: '40px', borderRadius: '12px',
                background: input.trim() && !loading ? 'linear-gradient(135deg,#00D4AA,#00A882)' : 'rgba(255,255,255,0.08)',
                border: 'none', cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '18px', transition: 'all 0.2s', flexShrink: 0,
                boxShadow: input.trim() && !loading ? '0 4px 15px rgba(0,212,170,0.3)' : 'none',
              }}
            >⬆</button>
          </div>
          <p style={{ textAlign: 'center', fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>
            Press Enter to send · AI responses are for pre-consultation only, not medical advice
          </p>
        </div>
      )}

      <style>{`
        @keyframes pulseGlow {
          0%, 100% { box-shadow: 0 0 20px rgba(0,212,170,0.4); }
          50% { box-shadow: 0 0 40px rgba(0,212,170,0.8); }
        }
      `}</style>
    </div>
  );
}