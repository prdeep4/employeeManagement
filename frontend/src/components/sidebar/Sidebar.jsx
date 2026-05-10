import React from 'react';
import { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { PermissionContext } from '../../context/PermissionContext';
import { hasRelativePermission } from '../../utils/permission';
import './Sidebar.css';

const Sidebar = () => {
  const { permissions } = useContext(PermissionContext);

  const showDashboard = hasRelativePermission(permissions, 'MENU_DASHBOARD');
  const showUsers = hasRelativePermission(permissions, 'MENU_USERS');
  const showCredentials = hasRelativePermission(permissions, 'MENU_CREDENTIALS');
  const showDsrReview = hasRelativePermission(permissions, 'MENU_DSR_REVIEW');
  const showDsrHrReview = hasRelativePermission(permissions, 'DSR_VIEW_ALL');
  const showLeaveReview = hasRelativePermission(permissions, 'MENU_LEAVE_REVIEW');
  const showLeaveHrReview = hasRelativePermission(permissions, 'LEAVE_VIEW_ALL');

  const defaultTo = showDashboard
    ? '/dashboard'
    : showUsers
        ? '/users'
        : '/dashboard';

  return (
    <aside className="sidebar" aria-label="Main navigation">
      <NavLink className="sidebar-brand" to={defaultTo}>
        EMS
      </NavLink>
      <ul className="sidebar-nav">
        <li>
          <NavLink className="nav-link" to="/dashboard" end>
            Dashboard
          </NavLink>
        </li>
        <li>
          <NavLink className="nav-link" to="/my-profile">
            My Profile
          </NavLink>
        </li>
        {showUsers && (
          <li>
            <NavLink className="nav-link" to="/users">
              Users
            </NavLink>
          </li>
        )}
        {showCredentials && (
          <>
            <li>
              <NavLink className="nav-link" to="/credentials">
                Credentials
              </NavLink>
            </li>
            <li>
              <NavLink className="nav-link" to="/configurations">
                Configurations
              </NavLink>
            </li>
          </>
        )}
        <li>
          <NavLink className="nav-link" to="/my-dsr">
            My DSR
          </NavLink>
        </li>
        <li>
          <NavLink className="nav-link" to="/my-holidays">
            My Holidays
          </NavLink>
        </li>
        <li>
          <NavLink className="nav-link" to="/my-leaves">
            My Leaves
          </NavLink>
        </li>
        {showDsrReview && (
          <li>
            <NavLink className="nav-link" to="/dsr-review">
              DSR Review (Manager)
            </NavLink>
          </li>
        )}
        {showDsrHrReview && (
          <li>
            <NavLink className="nav-link" to="/dsr-hr-review">
              DSR Review (HR)
            </NavLink>
          </li>
        )}
        {showLeaveReview && (
          <li>
            <NavLink className="nav-link" to="/leave-review">
              Leave Review (Manager)
            </NavLink>
          </li>
        )}
        {showLeaveHrReview && (
          <li>
            <NavLink className="nav-link" to="/leave-hr-review">
              Leave Review (HR)
            </NavLink>
          </li>
        )}
      </ul>
    </aside>
  );
};

export default Sidebar;
