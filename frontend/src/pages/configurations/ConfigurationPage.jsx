import React, { useState, useContext } from 'react';
import { Container, Tabs, Tab, Card } from 'react-bootstrap';
import DepartmentTab from './tabs/DepartmentTab';
import DesignationTab from './tabs/DesignationTab';
import ProjectTab from './tabs/ProjectTab';
import ReportingMappingTab from './tabs/ReportingMappingTab';
import HolidayCalendarTab from './tabs/HolidayCalendarTab';
import ShiftTab from './tabs/ShiftTab';
import LeaveTypeTab from './tabs/LeaveTypeTab';
import LeaveBalanceTab from './tabs/LeaveBalanceTab';
import { PermissionContext } from '../../context/PermissionContext';
import { hasRelativePermission } from '../../utils/permission';

const ConfigurationPage = () => {
    const { permissions } = useContext(PermissionContext);
    const showHolidays = hasRelativePermission(permissions, 'HOLIDAY_CONFIG_MANAGE');
    const showLeaves = hasRelativePermission(permissions, 'LEAVE_CONFIG_MANAGE');
    const [key, setKey] = useState('departments');

    return (
        <Container className="py-5">
            <Card className="shadow-sm border-0">
                <Card.Header className="bg-white py-3">
                    <h2 className="mb-0">HR Configurations</h2>
                    <p className="text-muted mb-0">Manage system-wide entities and employee reporting structures</p>
                </Card.Header>
                <Card.Body>
                    <Tabs
                        id="config-tabs"
                        activeKey={key}
                        onSelect={(k) => setKey(k)}
                        className="mb-3"
                    >
                        <Tab eventKey="departments" title="Departments">
                            <DepartmentTab />
                        </Tab>
                        <Tab eventKey="designations" title="Designations">
                            <DesignationTab />
                        </Tab>
                        <Tab eventKey="projects" title="Projects">
                            <ProjectTab />
                        </Tab>
                        <Tab eventKey="reporting" title="Reporting Structure">
                            <ReportingMappingTab />
                        </Tab>
                        {showHolidays && (
                            <Tab eventKey="holidayCalendars" title="Holiday Calendars">
                                <HolidayCalendarTab />
                            </Tab>
                        )}
                        {showHolidays && (
                            <Tab eventKey="shifts" title="Shifts">
                                <ShiftTab />
                            </Tab>
                        )}
                        {showLeaves && (
                            <Tab eventKey="leaveTypes" title="Leave Types">
                                <LeaveTypeTab />
                            </Tab>
                        )}
                        {showLeaves && (
                            <Tab eventKey="leaveBalances" title="Leave Balances">
                                <LeaveBalanceTab />
                            </Tab>
                        )}
                    </Tabs>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default ConfigurationPage;
