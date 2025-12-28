import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';

function App() {
  const [area, setArea] = useState('');
  const [date, setDate] = useState('');
  const [name, setName] = useState('');
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // ----------------------
  // פונקציה להמרת שגיאות לטקסט 
  // ----------------------
  const friendlyError = (err) => {
    if (!err) return '';
    if (err.message.includes('duplicate')) {
      return 'כבר קיימת הזמנה לאזור זה בתאריך הרצוי.';
    }
    return 'אירעה שגיאה: ' + err.message;
  };

  // ----------------------
  // שליפת הזמנות עתידיות
  // ----------------------
  const fetchReservations = async () => {
    setLoading(true);
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('reservations')
      .select('*')
      .gte('date', today)
      .order('date', { ascending: true });

    if (error) setError(friendlyError(error));
    else setReservations(data);

    setLoading(false);
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  // ----------------------
  // שליחת הזמנה
  // ----------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!area || !date || !name) {
      setError('אנא מלאי את כל השדות.');
      return;
    }

    const { data, error } = await supabase
      .from('reservations')
      .insert([{ area, date, name }]);

    if (error) setError(friendlyError(error));
    else {
      setSubmitted(true);
      fetchReservations();
    }
  };

  // ----------------------
  // איפוס הטופס להזמנה חדשה
  // ----------------------
  const handleNewReservation = () => {
    setArea('');
    setDate('');
    setName('');
    setSubmitted(false);
    setError('');
  };

  // ----------------------
  // מחיקת הזמנה
  // ----------------------
  const handleDelete = async (id) => {
    const { error } = await supabase
      .from('reservations')
      .delete()
      .eq('id', id);

    if (error) setError(friendlyError(error));
    else fetchReservations();
  };

  // ----------------------
  // JSX
  // ----------------------
  return (
    <div style={
      { maxWidth: '700px', margin: '20px auto', fontFamily: 'Arial' ,direction: 'rtl'  }
      }>
      <h1 style={{textAlign: 'center'}}>בניין מנגדי-הזמנות</h1>

      {!submitted ? (
        <form onSubmit={handleSubmit} style={{
          backgroundColor: '#ffffff',
          padding: '25px',
          borderRadius: '15px',
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
          marginBottom: '30px'
        }}>
          <h2 style={{ textAlign: 'center', marginBottom: '20px', color: '#333' }}>שריין אזור</h2>
        
          <div style={{ marginBottom: '15px'}}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>איזור:</label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #ccc',
                fontSize: '14px',
                direction: 'rtl', // מימין לשמאל
                textAlign: 'right', // placeholder וגם value מיושר לימין
                boxSizing: 'border-box'
              }}
              required
            >
              <option value="">בחרי איזור</option>
              <option value="גינה">גינה</option>
              <option value="בריכה">בריכה</option>
              <option value="זולה">זולה</option>
            </select>
          </div>

        
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>תאריך:</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{
              width: '100%',
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid #ccc',
              fontSize: '14px',
              direction: 'rtl',
              textAlign: 'right',
              boxSizing: 'border-box'
            }} required />
          </div>
        
          <div style={{ marginBottom: '15px' }}>  {/*maxWidth: '400px', width: '100%' אם רוצים שיהיה קצר*/}
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>שם:</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #ccc',
                fontSize: '14px',
                direction: 'rtl',
                textAlign: 'right',
                boxSizing: 'border-box'
              }}
              placeholder="הכנס שם"
              required
            />
          </div>

        
          <button type="submit" style={{
            width: '100%',
            padding: '14px',
            backgroundColor: '#4CAF50',
            color: '#fff',
            fontWeight: 'bold',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            fontSize: '16px'
          }}>שריין</button>
        </form>
        
      ) : (
        <div style={{ marginBottom: '20px' }}>
          <p style={{ color: 'green', fontWeight: 'bold' }}>השריון בוצע בהצלחה!</p>
          <button onClick={handleNewReservation}>שריון חדש</button>
        </div>
      )}

      {error && <p style={{ color: 'red' }}>{error}</p>}
      <h2 style={{ textAlign: 'center', marginBottom: '20px', color: '#333' }}>הזמנות עתידיות</h2>

      {loading ? (
        <p>טוען...</p>
      ) : (
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'center',
          }}
        >
          <thead>
            <tr>
              <th style={{ borderBottom: '1px solid #ccc', padding: '8px' }}>שם</th>
              <th style={{ borderBottom: '1px solid #ccc', padding: '8px' }}>איזור</th>
              <th style={{ borderBottom: '1px solid #ccc', padding: '8px' }}>תאריך</th>
              <th style={{ borderBottom: '1px solid #ccc', padding: '8px' }}>פעולה</th>
            </tr>
          </thead>
          <tbody>
            {reservations.length === 0 && (
              <tr>
                <td colSpan="4" style={{ padding: '10px', textAlign: 'center' }}>אין הזמנות עתידיות</td>
              </tr>
            )}
            {reservations.map((r, idx) => {
              // קביעת צבע רקע לפי האזור
              let areaColor = '';
              if (r.area === 'גינה אחורית עם בריכה') areaColor = '#fde2e2'; // אדום בהיר
              else if (r.area === 'גינה קדמית') areaColor = '#e2f7e2'; // ירוק בהיר
              else if (r.area === 'זולה') areaColor = '#e2e8fd'; // כחול בהיר

              return (
                <tr key={r.id} style={{
                  backgroundColor: idx % 2 === 0 ? '#fff' : '#f9f9f9',
                  transition: 'background-color 0.3s'
                }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = areaColor}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = idx % 2 === 0 ? '#fff' : '#f9f9f9'}>
                  <td style={{ padding: '10px' }}>{r.date}</td>
                  <td style={{ padding: '10px' }}>{r.area}</td>
                  <td style={{ padding: '10px' }}>{r.name}</td>
                  <td style={{ padding: '10px' }}>
                    <button onClick={() => handleDelete(r.id)} style={{
                      padding: '6px 12px',
                      backgroundColor: '#e74c3c',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}>מחק</button>
                  </td>
                </tr>
              );
            })}
          </tbody>

        </table>
      )}
    </div>
  );
}

export default App;
