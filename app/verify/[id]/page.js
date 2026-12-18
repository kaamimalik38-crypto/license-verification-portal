import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default async function VerifyPage({ params }) {
  const { data: license } = await supabase
    .from('licenses')
    .select('*')
    .eq('license_number', params.id)
    .single();

  if (!license) {
    return (
      <div style={{padding: 40, textAlign: 'center', fontFamily: 'Arial'}}>
        <h1 style={{color: 'red'}}>❌ Invalid License</h1>
        <p>Yeh license number system mein maujood nahi hai.</p>
      </div>
    );
  }

  const isValid = license.status === 'active' &&
    (!license.expiry_date || new Date(license.expiry_date) >= new Date());

  return (
    <div style={{padding: 30, maxWidth: 500, margin: 'auto', fontFamily: 'Arial'}}>
      <h1 style={{color: isValid ? 'green' : 'red', textAlign: 'center'}}>
        {isValid ? '✅ License Valid' : '❌ License Expired/Inactive'}
      </h1>
      <div style={{border: '1px solid #ccc', padding: 20, borderRadius: 10, marginTop: 20}}>
        <p><b>Holder Name:</b> {license.holder_name}</p>
        <p><b>License Number:</b> {license.license_number}</p>
        <p><b>Civil Number:</b> {license.civil_number}</p>
        <p><b>Nationality:</b> {license.nationality}</p>
        <p><b>Verification No:</b> {license.verification_no}</p>
        <p><b>Category:</b> {license.category}</p>
        <p><b>Issue Date:</b> {license.issue_date}</p>
        <p><b>Expiry Date:</b> {license.expiry_date}</p>
        <p><b>Status:</b> {license.status.toUpperCase()}</p>
        {license.photo_url && (
          <img src={license.photo_url} alt="Holder" style={{width: 150, marginTop: 10}} />
        )}
      </div>
      <p style={{textAlign: 'center', marginTop: 20, color: '#888'}}>
        License Verification Portal
      </p>
    </div>
  );
}
