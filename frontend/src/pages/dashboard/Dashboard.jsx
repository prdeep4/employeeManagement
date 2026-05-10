import React, { useContext, useEffect, useMemo, useState } from 'react';
import { PermissionContext } from '../../context/PermissionContext';
import { hasRelativePermission } from '../../utils/permission';
import dashboardService from '../../services/dashboardService';
import './Dashboard.css';

const Dashboard = () => {
  const { permissions } = useContext(PermissionContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [monthFilter, setMonthFilter] = useState(new Date().getMonth() + 1);
  const [weekOffset, setWeekOffset] = useState(0);

  const isHrView = hasRelativePermission(permissions, 'MENU_USERS') || hasRelativePermission(permissions, 'DSR_VIEW_ALL');

  const monthOptions = useMemo(() => ([
    { value: 1, label: 'January' }, { value: 2, label: 'February' }, { value: 3, label: 'March' },
    { value: 4, label: 'April' }, { value: 5, label: 'May' }, { value: 6, label: 'June' },
    { value: 7, label: 'July' }, { value: 8, label: 'August' }, { value: 9, label: 'September' },
    { value: 10, label: 'October' }, { value: 11, label: 'November' }, { value: 12, label: 'December' },
  ]), []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const summary = await dashboardService.getSummary({ birthdayMonth: monthFilter, weekOffset });
        setData(summary);
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [monthFilter, weekOffset]);

  const myDsrLastWeek = data?.myDsrLastWeek || [];
  const birthdays = data?.birthdays || [];
  const me = data?.myEmployeeDetail;

  const dsrCols = Math.max(myDsrLastWeek.length, 1);

  return (
    <div className="dashboard-page">
      <h1 className="dashboard-page-title">Dashboard</h1>

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-secondary" /></div>
      ) : (
        <div className="d-flex flex-column gap-3">
          <div className="row g-3">
            <div className="col-12 col-lg-6">
              <div className="dash-card h-100">
                <div className="dash-card-title">My profile</div>
                {!me ? (
                  <p className="text-muted small mb-0">No profile details available.</p>
                ) : (
                  <dl className="row mb-0 dash-kv">
                    <dt className="col-sm-4">Name</dt>
                    <dd className="col-sm-8">{me.name || '—'}</dd>
                    <dt className="col-sm-4">Email</dt>
                    <dd className="col-sm-8">{me.email || '—'}</dd>
                    <dt className="col-sm-4">Designation</dt>
                    <dd className="col-sm-8">{me.designation || '—'}</dd>
                    <dt className="col-sm-4">Department</dt>
                    <dd className="col-sm-8">{me.department || '—'}</dd>
                    <dt className="col-sm-4">Next appraisal</dt>
                    <dd className="col-sm-8">
                      {me.nextAppraisalDate ? new Date(me.nextAppraisalDate).toLocaleDateString() : '—'}
                    </dd>
                  </dl>
                )}
                {isHrView && (
                  <>
                    <hr className="dash-divider" />
                    <div className="row g-3">
                      <div className="col-sm-6">
                        <div className="dash-stat-label">Total employees</div>
                        <div className="dash-stat-value">{data?.totalEmployees ?? 0}</div>
                      </div>
                      <div className="col-sm-6">
                        <div className="dash-stat-label">On leave today</div>
                        <div className="dash-stat-value">{data?.employeesOnLeaveToday ?? 0}</div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="col-12 col-lg-6">
              <div className="dash-card h-100">
                <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center dash-toolbar mb-2">
                  <div className="dash-card-title mb-0">Birthdays in Organization</div>
                  <div className="d-flex gap-2 flex-shrink-0">
                    <select
                      className="form-select form-select-sm"
                      value={monthFilter}
                      onChange={(e) => setMonthFilter(Number(e.target.value))}
                    >
                      {monthOptions.map((m) => (
                        <option key={m.value} value={m.value}>{m.label}</option>
                      ))}
                    </select>
                    <select
                      className="form-select form-select-sm"
                      value={weekOffset}
                      onChange={(e) => setWeekOffset(Number(e.target.value))}
                    >
                      <option value={0}>This Week</option>
                      <option value={1}>Next Week</option>
                    </select>
                  </div>
                </div>
                <div className="table-responsive dash-table-wrap">
                  <table className="table table-sm align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Name</th>
                        <th>Date of Birth</th>
                      </tr>
                    </thead>
                    <tbody>
                      {birthdays.length === 0 ? (
                        <tr>
                          <td colSpan={2} className="text-muted text-center py-3">
                            No birthdays in selected range.
                          </td>
                        </tr>
                      ) : (
                        birthdays.map((b) => (
                          <tr key={`${b.userId}-${b.dateOfBirth}`}>
                            <td>{b.name}</td>
                            <td>{new Date(b.dateOfBirth).toLocaleDateString()}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <div className="dash-card dash-card-dsr-wide">
            <div className="dash-card-title">My DSR Status (Last 7 Days)</div>
            <div
              className="dash-dsr-grid dash-dsr-grid--full"
              style={{ gridTemplateColumns: `repeat(${dsrCols}, minmax(0, 1fr))` }}
            >
              {myDsrLastWeek.map((d) => {
                const isPending = d.status === 'PENDING';
                return (
                  <div
                    className={`dash-dsr-cell ${isPending ? 'dash-dsr-cell--pending' : ''}`}
                    key={d.date}
                  >
                    <div className="dash-dsr-cell-date">{new Date(d.date).toLocaleDateString()}</div>
                    <div className="dash-dsr-cell-status">{d.status}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
