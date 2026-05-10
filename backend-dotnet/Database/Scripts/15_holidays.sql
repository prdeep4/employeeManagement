-- Holiday calendars (HR-managed)
CREATE TABLE [holiday_calendars] (
    [id]            BIGINT IDENTITY(1,1) PRIMARY KEY,
    [calendar_name] NVARCHAR(200) NOT NULL,
    [description]   NVARCHAR(500) NULL,
    [is_active]     BIT NOT NULL CONSTRAINT [DF_hol_cal_is_active] DEFAULT (1),
    [created_at]    DATETIME NOT NULL CONSTRAINT [DF_hol_cal_created_at] DEFAULT (GETDATE()),
    [updated_at]    DATETIME NULL
);
GO

-- One-day holidays per calendar
CREATE TABLE [holiday_calendar_days] (
    [id]                   BIGINT IDENTITY(1,1) PRIMARY KEY,
    [holiday_calendar_id]  BIGINT NOT NULL,
    [holiday_date]         DATE NOT NULL,
    [holiday_name]         NVARCHAR(200) NOT NULL,
    [description]          NVARCHAR(500) NULL,
    [is_active]            BIT NOT NULL CONSTRAINT [DF_hol_day_is_active] DEFAULT (1),
    CONSTRAINT [FK_hol_days_calendar] FOREIGN KEY ([holiday_calendar_id])
        REFERENCES [holiday_calendars]([id]) ON DELETE CASCADE
);
-- Enforce uniqueness for active rows only (application validates; filtered index optional in prod)
CREATE UNIQUE NONCLUSTERED INDEX [UX_hol_day_active_calendar_date]
ON [holiday_calendar_days]([holiday_calendar_id], [holiday_date])
WHERE [is_active] = 1;
GO

CREATE TABLE [shifts] (
    [id]                   BIGINT IDENTITY(1,1) PRIMARY KEY,
    [holiday_calendar_id]  BIGINT NOT NULL,
    [shift_name]           NVARCHAR(200) NOT NULL,
    [start_time]           TIME(0) NULL,
    [end_time]             TIME(0) NULL,
    [description]          NVARCHAR(500) NULL,
    [is_active]            BIT NOT NULL CONSTRAINT [DF_shift_is_active] DEFAULT (1),
    CONSTRAINT [FK_shift_hol_calendar] FOREIGN KEY ([holiday_calendar_id])
        REFERENCES [holiday_calendars]([id])
);
GO

-- present_details.shift_id column is created in 10_present_details.sql; keep this for databases built before that change
IF COL_LENGTH(N'dbo.present_details', N'shift_id') IS NULL
BEGIN
    ALTER TABLE [present_details] ADD [shift_id] BIGINT NULL;
END
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.foreign_keys WHERE name = N'FK_present_shift' AND parent_object_id = OBJECT_ID(N'dbo.present_details')
)
BEGIN
    ALTER TABLE [present_details]
        ADD CONSTRAINT [FK_present_shift] FOREIGN KEY ([shift_id]) REFERENCES [shifts]([id]);
END
GO
