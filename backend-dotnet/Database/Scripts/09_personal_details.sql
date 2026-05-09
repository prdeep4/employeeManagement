CREATE TABLE [personal_details] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [user_id] BIGINT NULL,
    [date_of_birth] DATETIME NULL,
    [gender] NVARCHAR(20) NULL,
    [marital_status] NVARCHAR(20) NULL,
    [blood_group] NVARCHAR(10) NULL,
    [phone_number] NVARCHAR(20) NULL,
    [alternate_phone] NVARCHAR(20) NULL,
    [address] NVARCHAR(MAX) NULL,
    [city] NVARCHAR(100) NULL,
    [state] NVARCHAR(100) NULL,
    [country] NVARCHAR(100) NULL,
    [pincode] NVARCHAR(20) NULL,
    [emergency_contact_name] NVARCHAR(100) NULL,
    [emergency_contact_number] NVARCHAR(20) NULL,
    CONSTRAINT [FK_personal_users] FOREIGN KEY ([user_id]) REFERENCES [users]([id])
);
GO
