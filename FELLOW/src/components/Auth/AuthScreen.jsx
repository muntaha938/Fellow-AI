import React, { useState, useRef, useEffect } from 'react';
import './auth.css';
import { useFlowField } from './FlowField';
import { useFellowIntro } from './useFellowIntro';
import { useApp } from '../../context/AppContext';
import { Clock, XCircle } from 'lucide-react';
import { isCampusEmail,normalizeEmail } from '../../utils/campus';
import { cohortLabel,studentForEmail } from '../../utils/timetable';
const DEMO_OTP=import.meta.env.DEV && import.meta.env.VITE_DEMO_OTP==='true';

export const AuthScreen = ({ exiting = false, onExited }) => {
  const { data, login, signup, showToast } = useApp();
  const [mode, setMode] = useState('login'); // login | signup | otp | submitted
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);

  // login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // signup
  const [form, setForm] = useState({
    name: '', email: '', password: '', cohortId: ''
  });
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState('');
  const [otpPurpose, setOtpPurpose] = useState('signup');
  const [destination,setDestination] = useState('');
  const [demoExpires,setDemoExpires]=useState(0);
  // refs for the background + opening animation
  const stageRef = useRef(null), fxRef = useRef(null), coverRef = useRef(null), videoRef = useRef(null);
  const darkRef = useRef(null), bgRef = useRef(null), cardRef = useRef(null), api = useRef({});
  const wordRef = useRef(null), wmRef = useRef(null), baseRef = useRef(null), ballRef = useRef(null);
  useFlowField(stageRef, fxRef);
  useFellowIntro({ stageRef, coverRef, videoRef, wordRef, wmRef, baseRef, ballRef, darkRef, bgRef, cardRef, api });
  useEffect(() => { if (exiting && api.current.exit) api.current.exit(() => onExited && onExited()); }, [exiting]); // eslint-disable-line

  // card height follows its content smoothly
  const innerRef = useRef(null);
  const [bodyH, setBodyH] = useState(null);
  useEffect(() => {
    const el = innerRef.current;
    if (!el || !window.ResizeObserver) return;
    const ro = new ResizeObserver(() => setBodyH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const [busy,setBusy]=useState(false);
  const [tok,setTok]=useState(null);
  const sendCode=async (address,purpose)=>{
    const mail=normalizeEmail(address);
    setError(''); setBusy(true); setOtp(''); setTok(null); setOtpSent('');
    setDestination(mail);setOtpPurpose(purpose);
    try {
      if(DEMO_OTP){
        const code=String(100000+(crypto.getRandomValues(new Uint32Array(1))[0]%900000));
        setOtpSent(code);setDemoExpires(Date.now()+600000);return true;
      }
      const r=await fetch('/api/send-code',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:mail,purpose})});
      const j=await r.json().catch(()=>({}));
      if(!r.ok||!j.token||!j.nonce)throw new Error(j.error||'Email service is not available. Configure Resend first.');
      setTok(j);return true;
    } catch(err){setError(err.message==='Failed to fetch'?'Could not reach the email service.':err.message);return false;}
    finally{setBusy(false);}
  };
  const handleLogin=async e=>{
    e.preventDefault();setError('');setNotice(null);
    const result=login(email,password);
    if(!result.ok){setNotice(result.code||null);return setError(result.error);}
    if(await sendCode(email,'login'))setMode('otp');
  };
  const handleSignupStart=async e=>{
    e.preventDefault();setError('');
    if(!form.name.trim())return setError('Enter your full name.');
    if(!isCampusEmail(form.email))return setError('Use your Beaconhouse email (@bic.edu.pk).');
    if(form.password.length<8)return setError('Password must be at least 8 characters.');
    if(!studentForEmail(data.timetable,form.email)&&!form.cohortId)return setError('Select your programme and year.');
    if(await sendCode(form.email,'signup'))setMode('otp');
  };
  const handleOtp=async e=>{
    e.preventDefault();setError('');
    if(!/^\d{6}$/.test(otp.trim()))return setError('Enter the six-digit code.');
    setBusy(true);
    try{
      if(tok){
        const r=await fetch('/api/verify-code',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:destination,code:otp.trim(),token:tok.token,exp:tok.exp,nonce:tok.nonce,purpose:otpPurpose})});
        const j=await r.json().catch(()=>({}));
        if(!r.ok||!j.ok)throw new Error(j.error||'That code is not correct.');
      }else if(!DEMO_OTP||!otpSent||Date.now()>demoExpires||otp.trim()!==otpSent)throw new Error('Incorrect or expired code.');
      if(otpPurpose==='login'){
        const result=login(email,password,true);
        if(!result.ok)throw new Error(result.error);
      }else{
        const result=signup(form);
        if(!result.ok)throw new Error(result.error);
        setMode('submitted');
      }
      setTok(null);setOtpSent('');
    }catch(err){setError(err.message||'Verification failed.');}
    finally{setBusy(false);}
  };
  const go=m=>{setMode(m);setError('');setNotice(null);setTok(null);setOtpSent('');};
  const roster=studentForEmail(data.timetable,form.email);
  return (
    <div className="fa-stage fa-pre" ref={stageRef}>
      <div className="fa-bg" ref={bgRef} aria-hidden="true">
        <canvas className="fa-fx" ref={fxRef} />
        <div className="fa-glow a" />
        <div className="fa-glow b" />
      </div>
      <div className="fa-flow">

      <div className="fa-mk">
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <div className="fa-wordmark" ref={wmRef}><span ref={baseRef} style={{ display: 'inline-block', width: 0, height: 0 }} />fellow</div>
        </div>
      </div>

      <div className="fa-card" ref={cardRef}>
        <div className="fa-rim" aria-hidden="true" />
        <div className="fa-glass">
          <div className="fa-body" style={bodyH == null ? undefined : { height: bodyH + 20 }}>
            <div ref={innerRef}>
              {(mode === 'login' || mode === 'signup') && (
                <div className="fa-tabs">
                  <button type="button" className={`fa-tab ${mode === 'login' ? 'on' : ''}`} onClick={() => go('login')}>Log in</button>
                  <button type="button" className={`fa-tab ${mode === 'signup' ? 'on' : ''}`} onClick={() => go('signup')}>Request access</button>
                </div>
              )}

              <div key={mode} className="fa-inner">
                {error && (
                  <div className="fa-err">
                    {notice === 'pending' ? <Clock size={16} /> : <XCircle size={16} />}
                    <span>{error}</span>
                  </div>
                )}

                {mode === 'login' && (
                  <form onSubmit={handleLogin} className="fa-col" style={{ gap: 18 }}>
                    <div>
                      <h2 className="fa-h2">Welcome back.</h2>
                      <p className="fa-p">Log in with your Beaconhouse email.</p>
                    </div>
                    <div><label className="fa-lbl">Beaconhouse email</label>
                      <input className="fa-fld" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="firstname.studentid@bic.edu.pk" /></div>
                    <div><label className="fa-lbl">Password</label>
                      <input className="fa-fld" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" /></div>
                    <button type="submit" className="fa-cta" style={{ marginTop: 4 }} disabled={busy}>{busy?'Sending code…':'Log in'}</button>
                    <button type="button" className="fa-ghost" onClick={() => go('signup')}>New here? Request access</button>
                    {DEMO_OTP && <div className="fa-demo">
                      <strong>Demo accounts</strong> (prototype only, remove before launch)<br />
                      Admin: demo.admin@bic.edu.pk / admin123<br />
                      Mentor: demo.mentor@bic.edu.pk / mentor123<br />
                      Student: demo.student@bic.edu.pk / student123<br />
                      Pending: demo.pending@bic.edu.pk / student123
                    </div>}
                  </form>
                )}

                {mode === 'signup' && (
                  <form onSubmit={handleSignupStart} className="fa-col" style={{ gap: 15 }}>
                    <div>
                      <h2 className="fa-h2">Request access.</h2>
                      <p className="fa-p">An admin approves every account, so only real students get in.</p>
                    </div>
                    <div><label className="fa-lbl">Full name</label>
                      <input className="fa-fld" required value={form.name} onChange={e => set('name', e.target.value)} placeholder="Your full name" /></div>
                    <div><label className="fa-lbl">Beaconhouse email (@bic.edu.pk)</label>
                      <input className="fa-fld" type="email" required value={form.email} onChange={e => set('email', e.target.value)} placeholder="firstname.studentid@bic.edu.pk" /></div>
                    <div><label className="fa-lbl">Password (8+ characters)</label>
                      <input className="fa-fld" type="password" required value={form.password} onChange={e => set('password', e.target.value)} /></div>
                    <div><label className="fa-lbl">Programme and year</label>
                      {roster?<p className="fa-p">{cohortLabel(data.timetable.cohorts.find(c=>c.id===roster.cohortId))} (from student roster)</p>:
                      <select className="fa-fld" required value={form.cohortId} onChange={e=>set('cohortId',e.target.value)}>
                        <option value="">Select your cohort</option>{data.timetable.cohorts.map(c=><option key={c.id} value={c.id}>{cohortLabel(c)}</option>)}
                      </select>}
                    </div>
                    <button type="submit" className="fa-cta" style={{ marginTop: 4 }} disabled={busy}>{busy ? 'Sending...' : 'Send verification code'}</button>
                  </form>
                )}

                {mode === 'otp' && (
                  <form onSubmit={handleOtp} className="fa-col" style={{ gap: 20 }}>
                    <div>
                      <h2 className="fa-h2">Check your inbox.</h2>
                      <p className="fa-p">{DEMO_OTP?'Local testing only: no email was sent.':'We sent a 6-digit code to'} <strong>{destination}</strong>. {DEMO_OTP?'':'Enter it to confirm the address.'}</p>
                    </div>
                    {DEMO_OTP && otpSent && <div className="fa-demo">Demo verification code: <strong data-demo-code>{otpSent}</strong></div>}
                    <div><label className="fa-lbl">Verification code</label>
                      <input className="fa-fld" required inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={e => setOtp(e.target.value)} placeholder="123456" style={{ textAlign: 'center', letterSpacing: '.5em', fontSize: 22, fontWeight: 600, height: 60 }} /></div>
                    <button type="submit" className="fa-cta" disabled={busy}>{busy ? 'Checking...' : otpPurpose==='login'?'Verify and log in':'Verify and submit request'}</button>
                    <button type="button" className="fa-ghost" disabled={busy} onClick={()=>sendCode(destination,otpPurpose)}>Resend code</button>
                    <button type="button" className="fa-ghost" onClick={() => go(otpPurpose)}>Back</button>
                  </form>
                )}

                {mode === 'submitted' && (
                  <div className="fa-col" style={{ alignItems: 'center', textAlign: 'center', gap: 16, padding: '14px 0 4px' }}>
                    <Clock size={42} color="#F5F0E6" />
                    <h2 className="fa-h2" style={{ margin: 0 }}>Request received.</h2>
                    <p className="fa-p">{DEMO_OTP ? "Local demo verification completed. An admin must approve the request before you can log in." : "Your email is verified. An admin will review your account, and you can log in once it is approved."}</p>
                    <button type="button" className="fa-cta" style={{ width: '100%', marginTop: 8 }} onClick={() => { setMode('login'); setEmail(form.email); setPassword(''); setError(''); }}>Back to log in</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      </div>

      {/* opening animation layers */}
      <div className="fa-splash" ref={coverRef} aria-hidden="true" />
      <video className="fa-video" ref={videoRef} src="/fellow/fellow-splash.mp4" muted playsInline preload="auto" aria-hidden="true" />
      <img className="fa-word" ref={wordRef} src="/fellow/fellow-word.png" alt="" aria-hidden="true" />
      <img className="fa-word" ref={darkRef} src="/fellow/fellow-word-dark.png" alt="" aria-hidden="true" />
      <div className="fa-ballbox" ref={ballRef} aria-hidden="true"><span className="fa-ball" /></div>
    </div>
  );
};
