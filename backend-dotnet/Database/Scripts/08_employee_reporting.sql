CREATE TABLE [employee_reporting] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [manager_id] BIGINT NULL,
    [employee_id] BIGINT NULL,
    CONSTRAINT [FK_reporting_manager] FOREIGN KEY ([manager_id]) REFERENCES [users]([id]),
    CONSTRAINT [FK_reporting_employee] FOREIGN KEY ([employee_id]) REFERENCES [users]([id])
);
GO
