import React, { useEffect, useState } from 'react';
import holidayService from '../../services/holidayService';
import Loader from '../../components/loader/Loader';

function formatTime(span) {
  if (span === undefined || span === null || span === '') return '—';
  const s = typeof span === 'string' ? span : String(span);
  return s.length >= 5 ? s.slice(0, 5) : s;
}

const MyHolidaysPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const res = await holidayService.getMyCalendar();
        if (!cancelled) setData(res);
      } catch (e) {
        console.error(e);
        if (!cancelled) setData({ message: 'Could not load your holiday calendar.', holidays: [] });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <Loader />;

  const shift = data?.shift;
  const calendar = data?.calendar;
  const holidays = data?.holidays || [];
  const message = data?.message;

  return (
    <div>
      <h1 className="mb-4">My holidays</h1>

      {message && <div className="alert alert-info">{message}</div>}

      {shift && (
        <div className="card shadow-sm mb-3">
          <div className="card-body">
            <h5 className="card-title">Your shift</h5>
            <p className="mb-1">
              <strong>{shift.shiftName}</strong>
              {calendar && (
                <>
                  {' '}
                  — calendar: <strong>{calendar.calendarName}</strong>
                </>
              )}
            </p>
            <p className="text-muted small mb-0">
              Hours: {formatTime(shift.startTime)} — {formatTime(shift.endTime)}
            </p>
            {shift.description && <p className="mt-2 mb-0">{shift.description}</p>}
          </div>
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="card-title">Holiday list</h5>
          {holidays.length === 0 ? (
            <p className="text-muted mb-0">No holidays to show.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Date</th>
                    <th>Name</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {holidays.map((h) => (
                    <tr key={h.id}>
                      <td>{h.holidayDate ? new Date(h.holidayDate).toLocaleDateString() : '—'}</td>
                      <td>{h.holidayName}</td>
                      <td>{h.description || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyHolidaysPage;
