CREATE TABLE [leave_types] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [leave_type_name] NVARCHAR(200) NOT NULL,
    [annual_allowance_days] DECIMAL(5,2) NOT NULL DEFAULT (0),
    [is_paid] BIT NOT NULL DEFAULT (1),
    [is_active] BIT NOT NULL DEFAULT (1),
    [description] NVARCHAR(500) NULL,
    CONSTRAINT [UQ_leave_types_name] UNIQUE ([leave_type_name]),
    CONSTRAINT [CK_leave_types_allowance] CHECK ([annual_allowance_days] >= 0)
);
GO

CREATE TABLE [employee_leave_balances] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [user_id] BIGINT NOT NULL,
    [leave_type_id] BIGINT NOT NULL,
    [balance_year] INT NOT NULL,
    [opening_days] DECIMAL(6,2) NOT NULL DEFAULT (0),
    [used_days] DECIMAL(6,2) NOT NULL DEFAULT (0),
    [pending_days] DECIMAL(6,2) NOT NULL DEFAULT (0),
    [available_days] DECIMAL(6,2) NOT NULL DEFAULT (0),
    CONSTRAINT [FK_leave_bal_users] FOREIGN KEY ([user_id]) REFERENCES [users]([id]),
    CONSTRAINT [FK_leave_bal_types] FOREIGN KEY ([leave_type_id]) REFERENCES [leave_types]([id]),
    CONSTRAINT [UQ_leave_bal_user_type_year] UNIQUE ([user_id], [leave_type_id], [balance_year]),
    CONSTRAINT [CK_leave_bal_non_negative] CHECK ([opening_days] >= 0 AND [used_days] >= 0 AND [pending_days] >= 0 AND [available_days] >= 0)
);
GO

CREATE TABLE [leave_requests] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [user_id] BIGINT NOT NULL,
    [leave_type_id] BIGINT NOT NULL,
    [start_date] DATE NOT NULL,
    [end_date] DATE NOT NULL,
    [total_days] DECIMAL(5,2) NOT NULL,
    [reason] NVARCHAR(MAX) NULL,
    [status] NVARCHAR(30) NOT NULL DEFAULT ('PENDING_MANAGER'),
    [manager_remarks] NVARCHAR(MAX) NULL,
    [reviewed_by_user_id] BIGINT NULL,
    [reviewed_at] DATETIME NULL,
    [created_at] DATETIME NOT NULL DEFAULT (GETDATE()),
    [updated_at] DATETIME NULL,
    CONSTRAINT [FK_leave_req_users] FOREIGN KEY ([user_id]) REFERENCES [users]([id]),
    CONSTRAINT [FK_leave_req_types] FOREIGN KEY ([leave_type_id]) REFERENCES [leave_types]([id]),
    CONSTRAINT [FK_leave_req_reviewer] FOREIGN KEY ([reviewed_by_user_id]) REFERENCES [users]([id]),
    CONSTRAINT [CK_leave_req_status] CHECK ([status] IN ('PENDING_MANAGER', 'APPROVED', 'REJECTED', 'CANCELLED')),
    CONSTRAINT [CK_leave_req_dates] CHECK ([end_date] >= [start_date]),
    CONSTRAINT [CK_leave_req_days] CHECK ([total_days] > 0)
);
GO
