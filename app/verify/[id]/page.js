'use client';
import { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xgdqdoljehuotznhffia.supabase.co',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_0NpVM55l-7hoohl0rb6vDg_tuJoPOPE'
);

export default function Home() {
  const [view, setView] = useState('verify'); // 'admin' or 'verify'
  const [password, setPassword] = useState('');
  const [authed, setAuthed] = useState(false);
  const [form, setForm] = useState({
    license_number: '', holder_name: '', civil_number: '',
    nationality: '', verification_no: '', category: '',
    issue_date: '', expiry_date: '', photo_url: ''
  });
  const [qr, setQr] = useState('');
  const [msg, setMsg] = useState('');
  const [list, setList] = useState([]);
  const [searchId, setSearchId] = useState('');
  const [foundLicense, setFoundLicense] = useState(null);
  const [searched, setSearched] = useState(false);

  // URL se ID padhne ke liye
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || params.get('verify');
    if (id) {
      setSearchId(id);
      verifyLicense(id);
    }
    if (window.location.pathname.includes('admin')) {
      setView('admin');
    }
  }, []);

  async function verifyLicense(id) {
    setSearched(true);
    const { data } = await supabase
      .from('licenses')
      .select('*')
      .eq('license_number', id)
      .single();
    setFoundLicense(data || null);
  }

  function login() {
    if (password === 'Admin@123') {
      setAuthed(true);
      loadLicenses();
      setMsg('');
    } else {
      setMsg('❌ Galat password');
    }
  }

  async function loadLicenses() {
    const { data } = await supabase.from('licenses').select('*').order('created_at', { ascending: false });
    setList(data || []);
  }

  async function addLicense() {
    if (!form.license_number || !form.holder_name) {
      setMsg('License number aur name zaroori hai');
      return;
    }

    const { error } = await supabase.from('licenses').insert({
      ...form,
      status: 'active'
    });

    if (error) {
      setMsg('Error: ' + error.message);
      return;
    }

    const url = `${window.location.origin}/?verify=${form.license_number}`;
    const qrData = await QRCode.toDataURL(url, { width: 300 });
    setQr(qrData);
    setMsg('✅ License add ho gaya!');
    loadLicenses();
  }

  // ================= VERIFY VIEW =================
  if (view === 'verify') {
    return (
      <div style={{padding: 30, maxWidth: 500, margin: 'auto', fontFamily: 'Arial'}}>
        <h1 style={{textAlign: 'center'}}>🔍 License Verification</h1>
        
        <div style={{display:'flex', gap:10, marginBottom:20}}>
          <input 
            placeholder="Enter License Number..."
            value={searchId}
            onChange={e => setSearchId(e.target.value)}
            style={{flex:1, padding:10}}
          />
          <button onClick={() => verifyLicense(searchId)}
            style={{background:'#2563eb', color:'white', padding:10, border:'none', borderRadius:5}}>
            Verify
          </button>
        </div>

        {searched && !foundLicense && (
          <div style={{textAlign:'center', padding:20, border:'1px solid red', borderRadius:10}}>
            <h2 style={{color:'red'}}>❌ Invalid License</h2>
            <p>Yeh license number system mein maujood nahi hai.</p>
          </div>
        )}

        {foundLicense && (() => {
          const isValid = foundLicense.status === 'active' &&
            (!foundLicense.expiry_date || new Date(foundLicense.expiry_date) >= new Date());
          return (
            <div style={{border: '2px solid ' + (isValid ? 'green' : 'red'), padding: 20, borderRadius: 10, marginTop: 20}}>
              <h2 style={{color: isValid ? 'green' : 'red', textAlign: 'center'}}>
                {isValid ? '✅ License Valid' : '❌ License Expired/Inactive'}
              </h2>
              <hr/>
              <p><b>Holder Name:</b> {foundLicense.holder_name}</p>
              <p><b>License Number:</b> {foundLicense.license_number}</p>
              <p><b>Civil Number:</b> {foundLicense.civil_number}</p>
              <p><b>Nationality:</b> {foundLicense.nationality}</p>
              <p><b>Verification No:</b> {foundLicense.verification_no}</p>
              <p><b>Category:</b> {foundLicense.category}</p>
              <p><b>Issue Date:</b> {foundLicense.issue_date}</p>
              <p><b>Expiry Date:</b> {foundLicense.expiry_date}</p>
              <p><b>Status:</b> {foundLicense.status.toUpperCase()}</p>
              {foundLicense.photo_url && (
                <img src={foundLicense.photo_url} alt="Holder" style={{width: 150, marginTop: 10, borderRadius: 5}} />
              )}
            </div>
          );
        })()}
      </div>
    );
  }

  // ================= ADMIN VIEW =================
  if (!authed) {
    return (
      <div style={{padding: 40, maxWidth: 400, margin: 'auto', fontFamily: 'Arial', textAlign: 'center'}}>
        <h1>🔐 Admin Login</h1>
        <input type="password" placeholder="Enter Admin Password"
          onChange={e => setPassword(e.target.value)}
          style={{padding: 10, width: '100%', marginBottom: 10}} />
        <button onClick={login}
          style={{background: '#2563eb', color: 'white', padding: 12, border: 'none', borderRadius: 5, width: '100%'}}>
          Login
        </button>
        {msg && <p style={{color: 'red'}}>{msg}</p>}
      </div>
    );
  }

  return (
    <div style={{padding: 30, maxWidth: 700, margin: 'auto', fontFamily: 'Arial'}}>
      <h1>🔐 Admin Panel</h1>

      <h3>Add New License</h3>
      <input placeholder="License Number (e.g. LIC-001)"
        onChange={e => setForm({...form, license_number: e.target.value})}
        style={{display:'block', width:'100%', padding:10, marginBottom:10}} />
      <input placeholder="Holder Name"
        onChange={e => setForm({...form, holder_name: e.target.value})}
        style={{display:'block', width:'100%', padding:10, marginBottom:10}} />
      <input placeholder="Civil Number"
        onChange={e => setForm({...form, civil_number: e.target.value})}
        style={{display:'block', width:'100%', padding:10, marginBottom:10}} />
      <input placeholder="Nationality"
        onChange={e => setForm({...form, nationality: e.target.value})}
        style={{display:'block', width:'100%', padding:10, marginBottom:10}} />
      <input placeholder="Verification No"
        onChange={e => setForm({...form, verification_no: e.target.value})}
        style={{display:'block', width:'100%', padding:10, marginBottom:10}} />
      <input placeholder="Category (e.g. Heavy Vehicle Driver)"
        onChange={e => setForm({...form, category: e.target.value})}
        style={{display:'block', width:'100%', padding:10, marginBottom:10}} />
      <input type="date"
        onChange={e => setForm({...form, issue_date: e.target.value})}
        style={{display:'block', width:'100%', padding:10, marginBottom:10}} />
      <input type="date"
        onChange={e => setForm({...form, expiry_date: e.target.value})}
        style={{display:'block', width:'100%', padding:10, marginBottom:10}} />
      <input placeholder="Photo URL (optional)"
        onChange={e => setForm({...form, photo_url: e.target.value})}
        style={{display:'block', width:'100%', padding:10, marginBottom:10}} />

      <button onClick={addLicense}
        style={{background:'#16a34a', color:'white', padding:12, border:'none', borderRadius:5, width:'100%'}}>
        ➕ Add License & Generate QR
      </button>

      {msg && <p>{msg}</p>}

      {qr && (
        <div style={{textAlign:'center', marginTop:20}}>
          <img src={qr} alt="QR" style={{width:250}} />
          <br />
          <a href={qr} download="license-qr.png"
            style={{display:'inline-block', marginTop:10, background:'#2563eb', color:'white', padding:10, borderRadius:5, textDecoration:'none'}}>
            ⬇️ Download QR
          </a>
        </div>
      )}

      <hr style={{margin: '30px 0'}} />
      <h3>📋 All Licenses ({list.length})</h3>
      {list.map(l => (
        <div key={l.id} style={{border:'1px solid #ddd', padding:10, marginBottom:10, borderRadius:5}}>
          <b>{l.license_number}</b> — {l.holder_name} ({l.status})
        </div>
      ))}
    </div>
  );
}
